import json
import re
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from zipfile import ZipFile

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.table import Table, TableStyleInfo


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
DATA = ROOT / "data"
REGISTRY_PATH = DATA / "item-id-registry.json"
WORKBOOK_PATH = DATA / "danh-sach-vat-pham.xlsx"
RUNTIME_MAP_PATH = ASSETS / "item-id-map.js"
INDEX_PATH = ROOT / "index.html"
CORE_MOD_ITEMS_PATH = ASSETS / "core-graphics" / "core-mod-items.js"
PHAN_QUYET_PACKAGE_PATH = ROOT / "mods" / "phan_quyet.zip"
LEGACY_SEQUENCE_WIDTH = 100_000
SEQUENCE_WIDTH = 1_000
MAX_SEQUENCE = SEQUENCE_WIDTH - 1
DETAIL_FIELDS = ("dung", "bi_dong", "linh_luc", "chieu")
DETAIL_LABELS = {
    "dung": "Cách dùng",
    "bi_dong": "Nội tại",
    "linh_luc": "Linh lực",
    "chieu": "Chiêu thức",
}
HEADER_FILL = PatternFill("solid", fgColor="7B211A")
HEADER_FONT = Font(bold=True, color="FFF6DF")


class ContentAssetParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if (
            tag == "link"
            and attributes.get("rel") == "preload"
            and attributes.get("as") == "fetch"
            and "content-" in attributes.get("href", "")
        ):
            self.paths.append(attributes["href"])


def current_content_path():
    parser = ContentAssetParser()
    parser.feed(INDEX_PATH.read_text(encoding="utf-8"))
    if len(parser.paths) != 1:
        raise RuntimeError(
            f"Expected one preloaded game content file in {INDEX_PATH.name}, "
            f"found {len(parser.paths)}."
        )
    path = ASSETS / Path(parser.paths[0]).name
    if not path.is_file():
        raise RuntimeError(f"Preloaded game content file is missing: {path}.")
    return path


def add_mod_item(items, item):
    existing = items.get(item["id"])
    if existing:
        if existing["name"] != item["name"] or existing["type"] != item["type"]:
            raise RuntimeError(f"Conflicting mod item definition: {item['id']}.")
        return
    items[item["id"]] = item


def decode_js_string(value):
    normalized = re.sub(
        r"\\x([0-9a-fA-F]{2})",
        lambda match: "\\u00" + match.group(1),
        value,
    )
    return json.loads(f'"{normalized}"')


def js_number_field(source, name):
    match = re.search(
        rf"\b{re.escape(name)}\s*:\s*(-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)",
        source,
        re.IGNORECASE,
    )
    return float(match.group(1)) if match else None


def read_hong_tran_tien_items(items):
    source = ASSETS / "core-mods" / "hong_tran_tien" / "main.js"
    if not source.is_file():
        raise RuntimeError(f"Hồng Trần Tiên item source is missing: {source}.")

    pattern = re.compile(
        r'id:"(item\.[a-z0-9_]+)",ten:"((?:\\.|[^"\\])*)",loai:"([a-z_]+)"'
    )
    source_text = source.read_text(encoding="utf-8")
    matches = list(pattern.finditer(source_text))
    for index, match in enumerate(matches):
        item_id, encoded_name, item_type = match.groups()
        next_start = matches[index + 1].start() if index + 1 < len(matches) else len(source_text)
        item_data = source_text[match.end() : next_start]
        description_match = re.search(
            r'mo_ta:"((?:\\.|[^"\\])*)"', item_data
        )
        add_mod_item(
            items,
            {
                "id": item_id,
                "name": decode_js_string(encoded_name),
                "type": item_type,
                "description": (
                    decode_js_string(description_match.group(1))
                    if description_match
                    else None
                ),
                "quality": js_number_field(item_data, "pham_cap"),
                "realm": js_number_field(item_data, "canh_gioi"),
                "price": js_number_field(item_data, "gia"),
                "source": "Hồng Trần Tiên (core mod)",
                "details": {},
            },
        )


def read_core_mod_items(items):
    if not CORE_MOD_ITEMS_PATH.is_file():
        raise RuntimeError(f"Core mod item definitions are missing: {CORE_MOD_ITEMS_PATH}.")
    source = CORE_MOD_ITEMS_PATH.read_text(encoding="utf-8")
    match = re.search(r"String\.raw`([\s\S]*?)`", source)
    if not match:
        raise RuntimeError("Could not read the core mod item definitions.")
    content = json.loads(match.group(1))
    for source_path, records in content.items():
        if not isinstance(records, list):
            raise RuntimeError(f"Invalid core mod item list: {source_path}.")
        for record in records:
            item_id = record.get("id")
            name = record.get("ten")
            item_type = record.get("loai")
            if not all(isinstance(value, str) and value for value in (item_id, name, item_type)):
                raise RuntimeError(f"Incomplete core mod item in {source_path}.")
            add_mod_item(
                items,
                {
                    "id": item_id,
                    "name": name,
                    "type": item_type,
                    "description": record.get("mo_ta"),
                    "quality": record.get("pham_cap"),
                    "realm": record.get("canh_gioi"),
                    "price": record.get("gia"),
                    "source": "Core gameplay mod",
                    "details": {
                        key: record[key]
                        for key in DETAIL_FIELDS
                        if record.get(key) is not None
                    },
                },
            )


def yaml_number_field(source, name):
    match = re.search(rf"(?m)^\s+{re.escape(name)}:\s*(-?\d+(?:\.\d+)?)\s*$", source)
    if not match:
        return None
    number = float(match.group(1))
    return int(number) if number.is_integer() else number


def yaml_folded_field(source, name):
    lines = source.splitlines()
    for index, line in enumerate(lines):
        match = re.match(rf"^(\s+){re.escape(name)}:\s*(.*?)\s*$", line)
        if not match:
            continue
        indentation, value = len(match.group(1)), match.group(2)
        if value not in (">", "|", ">-", "|-"):
            return value.strip("\"'")
        collected = []
        for content_line in lines[index + 1 :]:
            if content_line.strip() and len(content_line) - len(content_line.lstrip()) <= indentation:
                break
            if content_line.strip():
                collected.append(content_line.strip())
        separator = "\n" if value.startswith("|") else " "
        return separator.join(collected)
    return None


def read_phan_quyet_items(items):
    if not PHAN_QUYET_PACKAGE_PATH.is_file():
        raise RuntimeError(
            f"Phần Quyết item package is missing: {PHAN_QUYET_PACKAGE_PATH}."
        )

    with ZipFile(PHAN_QUYET_PACKAGE_PATH) as package:
        source = "phan_quyet/content/items/phan_quyet.yaml"
        if source not in package.namelist():
            raise RuntimeError(f"Phần Quyết item data is missing from its package.")
        content = package.read(source).decode("utf-8-sig")

    blocks = re.split(r"(?m)^-\s+id:\s*", content)[1:]
    for block in blocks:
        item_id = block.splitlines()[0].strip()
        if not item_id.startswith("item."):
            continue
        name_match = re.search(r"(?m)^\s+ten:\s*(.*?)\s*$", block)
        type_match = re.search(r"(?m)^\s+loai:\s*(.*?)\s*$", block)
        if not name_match or not type_match:
            raise RuntimeError(f"Incomplete Phần Quyết item definition: {item_id}.")
        add_mod_item(
            items,
            {
                "id": item_id,
                "name": name_match.group(1).strip("\"'"),
                "type": type_match.group(1).strip("\"'"),
                "description": yaml_folded_field(block, "mo_ta"),
                "quality": yaml_number_field(block, "pham_cap"),
                "realm": yaml_number_field(block, "canh_gioi"),
                "price": yaml_number_field(block, "gia"),
                "source": "Phần Quyết (optional mod package)",
                "details": {},
            },
        )


def read_items():
    content_path = current_content_path()
    data = json.loads(content_path.read_text(encoding="utf-8"))
    items = {}

    def visit(value, source):
        if isinstance(value, dict):
            item_id = value.get("id")
            name = value.get("ten")
            if (
                isinstance(item_id, str)
                and item_id.startswith("item.")
                and isinstance(name, str)
            ):
                item_type = value.get("loai")
                if not isinstance(item_type, str) or not item_type:
                    raise RuntimeError(f"{item_id} has no item type in {source}.")
                if item_id in items:
                    raise RuntimeError(f"Duplicate game item ID: {item_id}.")
                items[item_id] = {
                    "id": item_id,
                    "name": name,
                    "type": item_type,
                    "description": value.get("mo_ta"),
                    "quality": value.get("pham_cap"),
                    "realm": value.get("canh_gioi"),
                    "price": value.get("gia"),
                    "source": source,
                    "details": {
                        key: value[key]
                        for key in DETAIL_FIELDS
                        if value.get(key) is not None
                    },
                }
            for child in value.values():
                visit(child, source)
        elif isinstance(value, list):
            for child in value:
                visit(child, source)

    for source, value in data.items():
        if source.startswith("/content/items/"):
            visit(value, source)

    read_core_mod_items(items)
    read_hong_tran_tien_items(items)
    read_phan_quyet_items(items)

    if not items:
        raise RuntimeError("No game item records were found.")
    return items


def load_registry(item_types):
    if REGISTRY_PATH.exists():
        registry = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
    else:
        registry = {"schema_version": 2, "category_codes": {}, "items": {}}

    schema_version = registry.get("schema_version")
    if schema_version not in (1, 2):
        raise RuntimeError("Unsupported item ID registry schema.")

    category_codes = registry.setdefault("category_codes", {})
    assigned_codes = set(category_codes.values())
    if len(assigned_codes) != len(category_codes):
        raise RuntimeError("Item category codes must be unique.")
    if any(
        not isinstance(code, int) or code < 10 or code > 99
        for code in assigned_codes
    ):
        raise RuntimeError("Item category codes must be integers from 10 through 99.")

    item_ids = registry.setdefault("items", {})
    if schema_version == 1:
        converted_ids = {}
        for item_id, numeric_id in item_ids.items():
            if not isinstance(numeric_id, int) or numeric_id <= 0:
                raise RuntimeError("Every registered numeric item ID must be positive.")
            category_code, sequence = divmod(numeric_id, LEGACY_SEQUENCE_WIDTH)
            if category_code not in assigned_codes or not 1 <= sequence <= MAX_SEQUENCE:
                raise RuntimeError(f"Cannot migrate numeric item ID {numeric_id}.")
            converted_id = category_code * SEQUENCE_WIDTH + sequence
            if converted_id in converted_ids.values():
                raise RuntimeError("Migrated numeric item IDs would not be unique.")
            converted_ids[item_id] = converted_id
        registry["items"] = item_ids = converted_ids
        registry["schema_version"] = 2

    next_code = max(assigned_codes, default=9) + 1
    for item_type in sorted(item_types):
        if item_type in category_codes:
            continue
        while next_code in assigned_codes:
            next_code += 1
        if next_code > 99:
            raise RuntimeError("No numeric category codes remain.")
        category_codes[item_type] = next_code
        assigned_codes.add(next_code)
        next_code += 1

    numeric_ids = list(item_ids.values())
    if any(not isinstance(value, int) or value <= 0 for value in numeric_ids):
        raise RuntimeError("Every registered numeric item ID must be a positive integer.")
    if len(numeric_ids) != len(set(numeric_ids)):
        raise RuntimeError("Numeric item IDs must be unique.")
    if any(
        value // SEQUENCE_WIDTH not in assigned_codes
        or not 1 <= value % SEQUENCE_WIDTH <= MAX_SEQUENCE
        for value in numeric_ids
    ):
        raise RuntimeError("Registered IDs must use a valid category range and sequence.")
    return registry


def assign_numeric_ids(items, registry):
    assignments = registry["items"]
    category_codes = registry["category_codes"]
    next_sequence = {}
    for numeric_id in assignments.values():
        category_code, sequence = divmod(numeric_id, SEQUENCE_WIDTH)
        next_sequence[category_code] = max(
            next_sequence.get(category_code, 0), sequence
        )

    for item_id in sorted(items):
        if item_id in assignments:
            continue
        item_type = items[item_id]["type"]
        category_code = category_codes[item_type]
        sequence = next_sequence.get(category_code, 0) + 1
        if sequence > MAX_SEQUENCE:
            raise RuntimeError(f"Category {item_type} has exhausted its ID range.")
        assignments[item_id] = category_code * SEQUENCE_WIDTH + sequence
        next_sequence[category_code] = sequence

    numeric_ids = [assignments[item_id] for item_id in items]
    if len(numeric_ids) != len(set(numeric_ids)):
        raise RuntimeError("Current game items have duplicate numeric IDs.")
    if any(numeric_id > 99_999 for numeric_id in numeric_ids):
        raise RuntimeError("Numeric item IDs must not exceed five digits.")


def excel_value(value):
    if value is None:
        return ""
    if isinstance(value, (dict, list)):
        value = json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    elif not isinstance(value, (str, int, float, bool)):
        value = str(value)
    if isinstance(value, str):
        value = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", value)
        if value.lstrip().startswith(("=", "+", "-", "@")):
            value = "'" + value
    return value


def add_table(sheet, name, headers, rows, widths):
    sheet.append(headers)
    for row in rows:
        sheet.append([excel_value(value) for value in row])

    sheet.freeze_panes = "A2"
    sheet.auto_filter.ref = sheet.dimensions
    sheet.sheet_view.showGridLines = False
    for cell in sheet[1]:
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.alignment = Alignment(vertical="center", wrap_text=True)
    sheet.row_dimensions[1].height = 30
    for row in sheet.iter_rows(min_row=2):
        sheet.row_dimensions[row[0].row].height = 34
        for cell in row:
            cell.alignment = Alignment(vertical="top", wrap_text=True)
    for column, width in widths.items():
        sheet.column_dimensions[column].width = width

    if rows:
        table = Table(displayName=name, ref=sheet.dimensions)
        table.tableStyleInfo = TableStyleInfo(
            name="TableStyleMedium2",
            showFirstColumn=False,
            showLastColumn=False,
            showRowStripes=True,
            showColumnStripes=False,
        )
        sheet.add_table(table)


def write_workbook(items, registry):
    workbook = Workbook()
    workbook.properties.title = "Danh sách vật phẩm Vạn Kiếp Tu Tiên"
    workbook.properties.subject = "ID số, tên, mô tả và dữ liệu công dụng vật phẩm"
    workbook.properties.creator = "Vạn Kiếp Tu Tiên"

    item_sheet = workbook.active
    item_sheet.title = "Vật phẩm"
    ordered = sorted(items.values(), key=lambda item: registry["items"][item["id"]])
    item_rows = []
    detail_rows = []
    for item in ordered:
        numeric_id = registry["items"][item["id"]]
        description = item["description"]
        if not isinstance(description, str) or not description.strip():
            description = "Không có mô tả riêng trong dữ liệu game."
        item_rows.append(
            (
                numeric_id,
                item["id"],
                item["name"],
                item["type"],
                description,
                item["quality"],
                item["realm"],
                item["price"],
                item["source"],
            )
        )
        for field, value in item["details"].items():
            serialized = json.dumps(value, ensure_ascii=False, indent=2)
            for part_number, start in enumerate(range(0, len(serialized), 30_000), 1):
                detail_rows.append(
                    (
                        numeric_id,
                        item["id"],
                        item["name"],
                        DETAIL_LABELS[field],
                        f"{part_number}/{(len(serialized) + 29_999) // 30_000}",
                        serialized[start : start + 30_000],
                    )
                )

    add_table(
        item_sheet,
        "GameItems",
        [
            "ID số (5 chữ số)",
            "ID gốc trong game",
            "Tên vật phẩm",
            "Loại",
            "Mô tả / công dụng",
            "Phẩm cấp",
            "Cảnh giới",
            "Giá",
            "Tệp dữ liệu",
        ],
        item_rows,
        {"A": 14, "B": 42, "C": 32, "D": 18, "E": 80, "F": 14, "G": 18, "H": 16, "I": 44},
    )
    for cell in item_sheet["A"][1:]:
        cell.number_format = "0"

    detail_sheet = workbook.create_sheet("Công dụng chi tiết")
    add_table(
        detail_sheet,
        "GameItemDetails",
        ["ID số", "ID gốc trong game", "Tên vật phẩm", "Trường", "Phần", "Dữ liệu chi tiết"],
        detail_rows,
        {"A": 14, "B": 42, "C": 32, "D": 24, "E": 10, "F": 100},
    )
    for cell in detail_sheet["A"][1:]:
        cell.number_format = "0"

    current_counts = Counter(item["type"] for item in items.values())
    prefix_counts = Counter(
        registry["items"][item_id] // SEQUENCE_WIDTH for item_id in items
    )
    code_to_type = {
        code: item_type for item_type, code in registry["category_codes"].items()
    }
    category_rows = []
    for code in sorted(registry["category_codes"].values()):
        item_type = code_to_type[code]
        category_rows.append(
            (
                code,
                item_type,
                code * SEQUENCE_WIDTH + 1,
                code * SEQUENCE_WIDTH + MAX_SEQUENCE,
                prefix_counts[code],
                current_counts[item_type],
            )
        )
    category_sheet = workbook.create_sheet("Nhóm ID")
    add_table(
        category_sheet,
        "ItemIdCategories",
        [
            "Mã nhóm",
            "Loại gốc khi cấp mã",
            "ID đầu dãy",
            "ID cuối dãy",
            "Số ID hiện tại",
            "Số vật phẩm theo loại hiện tại",
        ],
        category_rows,
        {"A": 14, "B": 28, "C": 18, "D": 18, "E": 20, "F": 28},
    )

    guide = workbook.create_sheet("Hướng dẫn")
    guide.sheet_view.showGridLines = False
    guide.append(["Danh mục vật phẩm"])
    guide.append([f"Tổng số vật phẩm trong bản dữ liệu này: {len(items):,}"])
    guide.append(["ID số = mã nhóm × 1000 + số thứ tự trong nhóm (1–999)."])
    guide.append(["ID số tối đa 5 chữ số; mỗi nhóm có tối đa 999 số thứ tự."])
    guide.append(["ID số giữ nguyên trong registry; vật phẩm mới được nối số tiếp theo trong nhóm."])
    guide.append(["ID gốc trong game được giữ để tra cứu và không thay thế ID nội bộ của game."])
    guide.append(["Mô tả lấy nguyên văn từ trường mo_ta; mục thiếu mô tả được ghi rõ."])
    guide.append(["Các trường dung, bi_dong, linh_luc và chieu được lưu ở sheet Công dụng chi tiết."])
    guide.column_dimensions["A"].width = 110
    guide["A1"].fill = HEADER_FILL
    guide["A1"].font = HEADER_FONT
    for row in guide.iter_rows():
        row[0].alignment = Alignment(vertical="top", wrap_text=True)
    workbook.active = 0
    temporary_path = WORKBOOK_PATH.with_name(
        f".{WORKBOOK_PATH.stem}.tmp{WORKBOOK_PATH.suffix}"
    )
    try:
        workbook.save(temporary_path)
        try:
            temporary_path.replace(WORKBOOK_PATH)
        except PermissionError as error:
            raise RuntimeError(
                f"Close {WORKBOOK_PATH.name} before regenerating the catalog."
            ) from error
    finally:
        if temporary_path.exists():
            temporary_path.unlink()


def main():
    DATA.mkdir(parents=True, exist_ok=True)
    items = read_items()
    registry = load_registry({item["type"] for item in items.values()})
    assign_numeric_ids(items, registry)

    category_codes = registry["category_codes"]
    registry["category_codes"] = {
        item_type: category_codes[item_type]
        for item_type in sorted(category_codes, key=category_codes.get)
    }
    registry["items"] = {
        item_id: registry["items"][item_id] for item_id in sorted(registry["items"])
    }
    runtime_items = sorted(
        ((registry["items"][item_id], item_id) for item_id in items),
        key=lambda pair: pair[0],
    )
    map_lines = [
        "window.tuTienNumericItemIds = Object.freeze({",
        *[
            f"  {json.dumps(str(numeric_id))}: {json.dumps(item_id)},"
            for numeric_id, item_id in runtime_items
        ],
        "});",
        "",
    ]
    write_workbook(items, registry)
    REGISTRY_PATH.write_text(
        json.dumps(registry, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    RUNTIME_MAP_PATH.write_text("\n".join(map_lines), encoding="utf-8")
    print(
        f"Created {len(items):,} current item mappings, "
        f"{len(registry['category_codes'])} categories, and {WORKBOOK_PATH}."
    )


if __name__ == "__main__":
    main()
