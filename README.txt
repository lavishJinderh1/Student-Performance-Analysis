Student Performance Analysis System
Course 2026CSAE100 - Computational Thinking & Programming
Batch 112

What it does
------------
Takes marks of students in 5 subjects (Maths, Physics, Chemistry, English, CS),
saves them in a CSV file, and then calculates total, average, percentage and
grade for each student. It also ranks the students, finds the topper of every
subject and shows which subjects a student is weak in (below 50 marks).
The final report is saved in report.txt.

How to run
----------
1. Install Python 3 (no extra libraries needed, only csv and os are used)
2. Open terminal in this folder
3. Run:  python main.py

Menu
----
1. Add student records
2. View all records
3. Search student by roll number
4. Analyse, rank and generate report
5. Exit

Files
-----
main.py           - the program
student_data.csv  - student records (5 sample students are already added)
report.txt        - created when you choose option 4

Delete student_data.csv if you want to start with an empty database.

Team
----
Lavish Jinderh   - data entry and validation
Sia Pandey       - CSV storage
Sai Bansal       - analytics and weak subject detection
Kanan Yadav      - ranking and report
Vaishnavi Singh  - testing, project report, README

Website version
---------------
Open website/index.html in any browser (just double click, no server needed).
It has the same features as main.py: add student with validation, view records,
search by roll number, and the ranked report with weak subject detection.
Data is stored in the browser (localStorage). You can download the records as
student_data.csv and the report as report.txt from the page.
