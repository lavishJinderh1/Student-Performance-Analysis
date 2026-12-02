# Student Performance Analysis System
# Course: 2026CSAE100 - Computational Thinking & Programming
# Batch 112

import csv
import os

DATA_FILE = "student_data.csv"
REPORT_FILE = "report.txt"
SUBJECTS = ["Maths", "Physics", "Chemistry", "English", "CS"]
PASS_MARK = 40
WEAK_LIMIT = 50


# ---------- Part 1: taking input (Lavish) ----------

def read_marks(subject):
    while True:
        try:
            m = float(input("  " + subject + " marks (0-100): "))
        except ValueError:
            print("  Please enter a number!")
            continue
        if m >= 0 and m <= 100:
            return m
        print("  Marks should be between 0 and 100")


def read_name():
    while True:
        name = input("Name: ").strip()
        # only letters and spaces allowed
        if name != "" and name.replace(" ", "").isalpha():
            return name.title()
        print("  Invalid name, use letters only")


def read_roll(used_rolls):
    while True:
        roll = input("Roll Number: ").strip()
        if roll == "":
            print("  Roll number can't be empty")
        elif roll in used_rolls:
            print("  This roll number is already taken")
        else:
            return roll


def get_student_data(old_rolls):
    students = []
    rolls = set(old_rolls)   # set so that we can check duplicates fast

    while True:
        try:
            n = int(input("How many students do you want to add? "))
            if n > 0:
                break
            print("  Enter a number greater than 0")
        except ValueError:
            print("  Enter a whole number")

    for i in range(n):
        print("\n--- Student", i + 1, "---")
        name = read_name()
        roll = read_roll(rolls)
        rolls.add(roll)
        marks = {}
        for sub in SUBJECTS:
            marks[sub] = read_marks(sub)
        students.append({"name": name, "roll": roll, "marks": marks})
    return students


# ---------- Part 2: csv file (Sia) ----------

def save_to_csv(students):
    # write header only if file is new/empty
    new_file = not os.path.isfile(DATA_FILE) or os.path.getsize(DATA_FILE) == 0
    f = open(DATA_FILE, "a", newline="")
    writer = csv.writer(f)
    if new_file:
        writer.writerow(["Name", "Roll"] + SUBJECTS)
    for s in students:
        row = [s["name"], s["roll"]]
        for sub in SUBJECTS:
            row.append(s["marks"][sub])
        writer.writerow(row)
    f.close()
    print("\nSaved to", DATA_FILE)


def load_from_csv():
    students = []
    try:
        f = open(DATA_FILE, newline="")
    except FileNotFoundError:
        print("No data file yet. Add some students first.")
        return students

    reader = csv.DictReader(f)
    for row in reader:
        try:
            marks = {}
            for sub in SUBJECTS:
                marks[sub] = float(row[sub])
        except (ValueError, KeyError, TypeError):
            print("Skipping bad row:", row)
            continue
        students.append({"name": row["Name"], "roll": row["Roll"], "marks": marks})
    f.close()
    return students


# ---------- Part 3: analysis (Sai) ----------

def calculate_stats(student):
    total = sum(student["marks"].values())
    student["total"] = total
    student["average"] = total / len(SUBJECTS)
    student["percentage"] = total / (len(SUBJECTS) * 100) * 100


def get_grade(avg):
    if avg >= 90:
        return "A+"
    elif avg >= 80:
        return "A"
    elif avg >= 70:
        return "B"
    elif avg >= 60:
        return "C"
    elif avg >= 50:
        return "D"
    elif avg >= PASS_MARK:
        return "E"
    else:
        return "F"


def find_weak_subjects(student):
    marks = student["marks"]
    lowest = min(marks, key=marks.get)
    weak = [sub for sub in marks if marks[sub] < WEAK_LIMIT]
    return lowest, weak


def subject_statistics(students):
    stats = {}
    for sub in SUBJECTS:
        values = [s["marks"][sub] for s in students]
        highest = max(values)
        toppers = [s["name"] for s in students if s["marks"][sub] == highest]
        stats[sub] = {
            "average": sum(values) / len(values),
            "highest": highest,
            "lowest": min(values),
            "toppers": toppers,
        }
    return stats


# ---------- Part 4: ranking and report (Kanan) ----------

def assign_ranks(students):
    ranked = sorted(students, key=lambda s: s["average"], reverse=True)
    for i in range(len(ranked)):
        # same average = same rank
        if i > 0 and ranked[i]["average"] == ranked[i - 1]["average"]:
            ranked[i]["rank"] = ranked[i - 1]["rank"]
        else:
            ranked[i]["rank"] = i + 1
    return ranked


def build_report(ranked, stats):
    line = "=" * 78
    out = []
    out.append(line)
    out.append("STUDENT PERFORMANCE ANALYSIS REPORT".center(78))
    out.append(line)
    out.append("")
    out.append("Total students: " + str(len(ranked)))

    class_avg = sum(s["average"] for s in ranked) / len(ranked)
    out.append("Class average: " + format(class_avg, ".2f"))

    top_avg = ranked[0]["average"]
    toppers = [s["name"] for s in ranked if s["average"] == top_avg]
    out.append("Class topper(s): " + ", ".join(toppers) + " (" + format(top_avg, ".2f") + ")")
    out.append("")

    out.append("RANK LIST")
    out.append("-" * 78)
    out.append(f"{'Rank':<6}{'Roll':<8}{'Name':<20}{'Total':>8}{'Avg':>8}{'%':>8}{'Grade':>7}")
    for s in ranked:
        out.append(f"{s['rank']:<6}{s['roll']:<8}{s['name']:<20}"
                   f"{s['total']:>8.1f}{s['average']:>8.2f}"
                   f"{s['percentage']:>8.2f}{get_grade(s['average']):>7}")
    out.append("")

    out.append("SUBJECT STATISTICS")
    out.append("-" * 78)
    out.append(f"{'Subject':<12}{'Average':>9}{'Highest':>9}{'Lowest':>9}   Topper(s)")
    for sub in SUBJECTS:
        st = stats[sub]
        out.append(f"{sub:<12}{st['average']:>9.2f}{st['highest']:>9.1f}"
                   f"{st['lowest']:>9.1f}   {', '.join(st['toppers'])}")
    out.append("")

    out.append("WEAK AREA DETECTION")
    out.append("-" * 78)
    for s in ranked:
        lowest, weak = find_weak_subjects(s)
        text = f"{s['name']} ({s['roll']}): lowest in {lowest} ({s['marks'][lowest]:.1f})"
        if len(weak) > 0:
            text += " | NEEDS ATTENTION: " + ", ".join(weak)
        else:
            text += " | no weak subject"
        out.append(text)
    out.append("")
    out.append(f"Weak = below {WEAK_LIMIT} marks, Failing = below {PASS_MARK} marks")
    out.append(line)
    return out


def save_report(lines):
    f = open(REPORT_FILE, "w")
    for l in lines:
        f.write(l + "\n")
    f.close()
    print("Report saved to", REPORT_FILE)


# ---------- menu options ----------

def analyse_and_report():
    students = load_from_csv()
    if len(students) == 0:
        print("No records to analyse.")
        return
    for s in students:
        calculate_stats(s)
    ranked = assign_ranks(students)
    stats = subject_statistics(students)
    lines = build_report(ranked, stats)
    print()
    for l in lines:
        print(l)
    save_report(lines)


def view_records():
    students = load_from_csv()
    if len(students) == 0:
        return
    print(f"\n{'Roll':<8}{'Name':<20}" + "".join(f"{sub:>10}" for sub in SUBJECTS))
    for s in students:
        row = f"{s['roll']:<8}{s['name']:<20}"
        for sub in SUBJECTS:
            row += f"{s['marks'][sub]:>10.1f}"
        print(row)


def search_student():
    roll = input("Enter roll number to search: ").strip()
    for s in load_from_csv():
        if s["roll"] == roll:
            calculate_stats(s)
            lowest, weak = find_weak_subjects(s)
            print(f"\n{s['name']} ({s['roll']})")
            for sub in SUBJECTS:
                print(f"  {sub:<10}{s['marks'][sub]:.1f}")
            print(f"  Total: {s['total']:.1f} | Average: {s['average']:.2f} | Grade: {get_grade(s['average'])}")
            print("  Weakest subject:", lowest)
            if len(weak) > 0:
                print("  Needs attention:", ", ".join(weak))
            return
    print("Student not found.")


def main():
    print("=" * 50)
    print("  Student Performance Analysis System")
    print("=" * 50)
    while True:
        print("\n1. Add student records")
        print("2. View all records")
        print("3. Search student by roll number")
        print("4. Analyse, rank and generate report")
        print("5. Exit")
        choice = input("Enter your choice (1-5): ").strip()

        if choice == "1":
            old_rolls = [s["roll"] for s in load_from_csv()] if os.path.isfile(DATA_FILE) else []
            save_to_csv(get_student_data(old_rolls))
        elif choice == "2":
            view_records()
        elif choice == "3":
            search_student()
        elif choice == "4":
            analyse_and_report()
        elif choice == "5":
            print("Bye!")
            break
        else:
            print("Invalid choice, enter 1 to 5.")


main()
