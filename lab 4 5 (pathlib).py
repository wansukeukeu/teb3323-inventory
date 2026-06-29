#part 5 file i/o with pathlib, csv, json
#9. pathlib.Path & context manager

from pathlib import Path

data_dir = Path(Path.cwd(), "data")
data_dir.mkdir(exist_ok=True)

report_path = data_dir / "report.txt"

print(report_path)          # data/report.txt
print(report_path.parent)   # data
print(report_path.stem)     # report
print(report_path.suffix)   # .txt
print(report_path.exists())

with open(report_path, "w") as f:
    f.write("Validation Report\n")
    f.write("=================\n")
    f.write("Records processed: 4\n")
    f.write("Records passed:    1\n")

with open(report_path) as f:
    print(f.read())