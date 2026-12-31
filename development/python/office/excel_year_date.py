#
# @(#)excel_year_date.py 2026.1
#
# Copyright (c) 2026 by DPAEVD
# All rights reserved
#
# author: Daniele Denti (daniele.denti@bluewin.ch)
#

import argparse
from datetime import date, timedelta
from pathlib import Path
from typing import Sequence
from zipfile import BadZipFile

from openpyxl import load_workbook
from openpyxl.utils.exceptions import InvalidFileException


DATE_FORMAT = "dd.mm.yyyy"


class WorkbookUpdateError(Exception):
    """Raised when the workbook cannot be updated."""


def parse_year(value: str) -> int:
    try:
        year = int(value)
        date(year, 1, 1)
    except ValueError as exc:
        raise argparse.ArgumentTypeError(
            f"invalid year '{value}': enter a year between 1 and 9999"
        ) from exc
    return year


def update_workbook(workbook_path: Path, sheet_name: str, year: int) -> None:
    try:
        workbook = load_workbook(workbook_path)
    except (
        InvalidFileException,
        BadZipFile,
        OSError,
        ValueError,
        KeyError,
        EOFError,
    ) as exc:
        raise WorkbookUpdateError(
            f"could not open workbook '{workbook_path}': {exc}"
        ) from exc

    try:
        if sheet_name in workbook.sheetnames:
            worksheet = workbook[sheet_name]
        else:
            worksheet = workbook.create_sheet(sheet_name)

        number_of_days = (date(year, 12, 31) - date(year, 1, 1)).days + 1
        final_row = max(worksheet.max_row, number_of_days)
        for row in range(1, final_row + 1):
            worksheet.cell(row=row, column=1).value = None

        for day in range(number_of_days):
            cell = worksheet.cell(row=day + 1, column=1)
            cell.value = date(year, 1, 1) + timedelta(days=day)
            cell.number_format = DATE_FORMAT

        workbook.save(workbook_path)
    except (OSError, ValueError, TypeError) as exc:
        raise WorkbookUpdateError(
            f"could not update workbook '{workbook_path}': {exc}"
        ) from exc
    finally:
        workbook.close()


def create_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Fill column A of an Excel sheet with every date in a year.",
        usage="%(prog)s --workbook WORKBOOK --sheet SHEET --year YEAR",
    )
    parser.add_argument("--workbook", required=True, type=Path)
    parser.add_argument("--sheet", required=True)
    parser.add_argument("--year", required=True, type=parse_year)
    return parser


def main(argv: Sequence[str] | None = None) -> int:
    parser = create_parser()
    args = parser.parse_args(argv)

    if not args.workbook.exists():
        parser.error(f"workbook does not exist: {args.workbook}")
    if not args.workbook.is_file():
        parser.error(f"workbook is not a file: {args.workbook}")
    if not args.sheet:
        parser.error("sheet name cannot be empty")

    try:
        update_workbook(args.workbook, args.sheet, args.year)
    except WorkbookUpdateError as exc:
        parser.error(str(exc))

    print(
        f"Updated sheet '{args.sheet}' in '{args.workbook}' "
        f"with all dates for {args.year}."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
