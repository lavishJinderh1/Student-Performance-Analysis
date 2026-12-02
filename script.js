// Student Performance Analysis System (web version)
// same logic as main.py, data is stored in the browser using localStorage

var SUBJECTS = ["Maths", "Physics", "Chemistry", "English", "CS"];
var PASS_MARK = 40;
var WEAK_LIMIT = 50;

var students = [];
var lastReportText = "";


// ---------- storage (like the csv part) ----------

function sampleData() {
    return [
        { name: "Priya Verma", roll: "101", marks: { Maths: 95, Physics: 92, Chemistry: 90, English: 94, CS: 95 } },
        { name: "Anil Kumar", roll: "102", marks: { Maths: 48, Physics: 45, Chemistry: 62, English: 70, CS: 44 } },
        { name: "Rohan Mehta", roll: "103", marks: { Maths: 80, Physics: 75, Chemistry: 78, English: 82, CS: 75 } },
        { name: "Karan Singh", roll: "104", marks: { Maths: 70, Physics: 85, Chemistry: 72, English: 78, CS: 85 } },
        { name: "Sneha Gupta", roll: "105", marks: { Maths: 76, Physics: 72, Chemistry: 74, English: 80, CS: 76 } }
    ];
}

function saveStudents() {
    localStorage.setItem("students", JSON.stringify(students));
}

function loadStudents() {
    var data = localStorage.getItem("students");
    if (data === null) {
        students = sampleData();
        saveStudents();
        return;
    }
    try {
        students = JSON.parse(data);
    } catch (e) {
        students = sampleData();
        saveStudents();
    }
}


// ---------- small helpers ----------

function esc(text) {
    // so that roll numbers cant break the html
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function showSection(name) {
    var names = ["add", "records", "search", "report"];
    for (var i = 0; i < names.length; i++) {
        document.getElementById("sec-" + names[i]).classList.add("hidden");
        document.getElementById("btn-" + names[i]).classList.remove("active");
    }
    document.getElementById("sec-" + name).classList.remove("hidden");
    document.getElementById("btn-" + name).classList.add("active");

    if (name === "records") {
        showRecords();
    }
}

function setMsg(text, type) {
    var m = document.getElementById("add-msg");
    m.textContent = text;
    m.className = "msg " + type;
}


// ---------- adding students (validation) ----------

function makeMarksInputs() {
    var box = document.getElementById("marks-box");
    var html = "";
    for (var i = 0; i < SUBJECTS.length; i++) {
        html += '<label>' + SUBJECTS[i] + ' (0-100)' +
                '<input type="text" id="m-' + SUBJECTS[i] + '" size="8"></label>';
    }
    box.innerHTML = html;
}

function rollExists(roll) {
    for (var i = 0; i < students.length; i++) {
        if (students[i].roll === roll) {
            return true;
        }
    }
    return false;
}

function addStudent(event) {
    event.preventDefault();

    var name = document.getElementById("name").value.trim();
    var roll = document.getElementById("roll").value.trim();

    // name should have only letters and spaces
    if (name === "" || !/^[A-Za-z ]+$/.test(name)) {
        setMsg("Invalid name. Use letters and spaces only.", "error");
        return false;
    }
    if (roll === "") {
        setMsg("Roll number cannot be empty.", "error");
        return false;
    }
    if (rollExists(roll)) {
        setMsg("This roll number already exists. Enter a different one.", "error");
        return false;
    }

    var marks = {};
    for (var i = 0; i < SUBJECTS.length; i++) {
        var sub = SUBJECTS[i];
        var text = document.getElementById("m-" + sub).value.trim();
        var m = Number(text);
        if (text === "" || isNaN(m)) {
            setMsg(sub + ": please enter a number.", "error");
            return false;
        }
        if (m < 0 || m > 100) {
            setMsg(sub + ": marks must be between 0 and 100.", "error");
            return false;
        }
        marks[sub] = m;
    }

    // title case for the name
    var words = name.split(" ");
    var finalName = "";
    for (var j = 0; j < words.length; j++) {
        if (words[j] !== "") {
            finalName += words[j][0].toUpperCase() + words[j].slice(1).toLowerCase() + " ";
        }
    }

    students.push({ name: finalName.trim(), roll: roll, marks: marks });
    saveStudents();
    setMsg("Student " + finalName.trim() + " saved.", "ok");
    document.getElementById("add-form").reset();
    return false;
}


// ---------- view records ----------

function showRecords() {
    if (students.length === 0) {
        document.getElementById("records-table").innerHTML = "<p>No records yet. Add students first.</p>";
        return;
    }
    var html = "<table><tr><th>Roll</th><th>Name</th>";
    for (var i = 0; i < SUBJECTS.length; i++) {
        html += "<th>" + SUBJECTS[i] + "</th>";
    }
    html += "<th>Delete</th></tr>";

    for (var k = 0; k < students.length; k++) {
        var s = students[k];
        html += "<tr><td>" + esc(s.roll) + "</td><td class='left'>" + esc(s.name) + "</td>";
        for (var j = 0; j < SUBJECTS.length; j++) {
            html += "<td>" + s.marks[SUBJECTS[j]].toFixed(1) + "</td>";
        }
        html += "<td><button class='del-btn' onclick='deleteStudent(" + k + ")'>X</button></td></tr>";
    }
    html += "</table>";
    document.getElementById("records-table").innerHTML = html;
}

function deleteStudent(index) {
    if (confirm("Delete " + students[index].name + "?")) {
        students.splice(index, 1);
        saveStudents();
        showRecords();
    }
}

function resetData() {
    if (confirm("This will remove all your records and bring back the 5 sample students. Continue?")) {
        students = sampleData();
        saveStudents();
        showRecords();
    }
}

function downloadFile(filename, text, type) {
    var blob = new Blob([text], { type: type });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
}

function downloadCSV() {
    var text = "Name,Roll," + SUBJECTS.join(",") + "\n";
    for (var i = 0; i < students.length; i++) {
        var s = students[i];
        var row = [s.name, s.roll];
        for (var j = 0; j < SUBJECTS.length; j++) {
            row.push(s.marks[SUBJECTS[j]]);
        }
        text += row.join(",") + "\n";
    }
    downloadFile("student_data.csv", text, "text/csv");
}


// ---------- analytics ----------

function calculateStats(student) {
    var total = 0;
    for (var i = 0; i < SUBJECTS.length; i++) {
        total += student.marks[SUBJECTS[i]];
    }
    student.total = total;
    student.average = total / SUBJECTS.length;
    student.percentage = total / (SUBJECTS.length * 100) * 100;
}

function getGrade(avg) {
    if (avg >= 90) return "A+";
    else if (avg >= 80) return "A";
    else if (avg >= 70) return "B";
    else if (avg >= 60) return "C";
    else if (avg >= 50) return "D";
    else if (avg >= PASS_MARK) return "E";
    else return "F";
}

function findWeakSubjects(student) {
    var lowest = SUBJECTS[0];
    var weak = [];
    for (var i = 0; i < SUBJECTS.length; i++) {
        var sub = SUBJECTS[i];
        if (student.marks[sub] < student.marks[lowest]) {
            lowest = sub;
        }
        if (student.marks[sub] < WEAK_LIMIT) {
            weak.push(sub);
        }
    }
    return { lowest: lowest, weak: weak };
}

function subjectStatistics(list) {
    var stats = {};
    for (var i = 0; i < SUBJECTS.length; i++) {
        var sub = SUBJECTS[i];
        var sum = 0;
        var highest = list[0].marks[sub];
        var lowest = list[0].marks[sub];
        for (var j = 0; j < list.length; j++) {
            var m = list[j].marks[sub];
            sum += m;
            if (m > highest) highest = m;
            if (m < lowest) lowest = m;
        }
        var toppers = [];
        for (var k = 0; k < list.length; k++) {
            if (list[k].marks[sub] === highest) {
                toppers.push(list[k].name);
            }
        }
        stats[sub] = { average: sum / list.length, highest: highest, lowest: lowest, toppers: toppers };
    }
    return stats;
}

function assignRanks(list) {
    var ranked = list.slice();
    ranked.sort(function (a, b) { return b.average - a.average; });
    for (var i = 0; i < ranked.length; i++) {
        // same average = same rank
        if (i > 0 && ranked[i].average === ranked[i - 1].average) {
            ranked[i].rank = ranked[i - 1].rank;
        } else {
            ranked[i].rank = i + 1;
        }
    }
    return ranked;
}


// ---------- search ----------

function searchStudent() {
    var roll = document.getElementById("search-roll").value.trim();
    var box = document.getElementById("search-result");

    for (var i = 0; i < students.length; i++) {
        if (students[i].roll === roll) {
            var s = students[i];
            calculateStats(s);
            var w = findWeakSubjects(s);

            var html = "<div class='box'><h3>" + esc(s.name) + " (" + esc(s.roll) + ")</h3><table><tr>";
            for (var j = 0; j < SUBJECTS.length; j++) {
                html += "<th>" + SUBJECTS[j] + "</th>";
            }
            html += "</tr><tr>";
            for (var k = 0; k < SUBJECTS.length; k++) {
                var m = s.marks[SUBJECTS[k]];
                var cls = m < WEAK_LIMIT ? " class='weak'" : "";
                html += "<td" + cls + ">" + m.toFixed(1) + "</td>";
            }
            html += "</tr></table>";
            html += "<p>Total: " + s.total.toFixed(1) + " | Average: " + s.average.toFixed(2) +
                    " | Grade: " + getGrade(s.average) + "</p>";
            html += "<p>Weakest subject: " + w.lowest + "</p>";
            if (w.weak.length > 0) {
                html += "<p class='weak'>Needs attention: " + w.weak.join(", ") + "</p>";
            }
            html += "</div>";
            box.innerHTML = html;
            return;
        }
    }
    box.innerHTML = "<p class='msg error'>Student not found.</p>";
}


// ---------- report ----------

function pad(text, width, right) {
    text = String(text);
    while (text.length < width) {
        text = right ? " " + text : text + " ";
    }
    return text;
}

function generateReport() {
    var box = document.getElementById("report-box");
    if (students.length === 0) {
        box.innerHTML = "<p class='msg error'>No student records to analyse.</p>";
        return;
    }

    for (var i = 0; i < students.length; i++) {
        calculateStats(students[i]);
    }
    var ranked = assignRanks(students);
    var stats = subjectStatistics(students);

    var classSum = 0;
    for (var a = 0; a < ranked.length; a++) {
        classSum += ranked[a].average;
    }
    var classAvg = classSum / ranked.length;
    var topAvg = ranked[0].average;
    var toppers = [];
    for (var b = 0; b < ranked.length; b++) {
        if (ranked[b].average === topAvg) {
            toppers.push(ranked[b].name);
        }
    }

    // html version
    var html = "<div class='box'>";
    html += "<p>Total students analysed: <b>" + ranked.length + "</b></p>";
    html += "<p>Class average: <b>" + classAvg.toFixed(2) + "</b></p>";
    html += "<p>Class topper(s): <b>" + esc(toppers.join(", ")) + "</b> (" + topAvg.toFixed(2) + ")</p></div>";

    html += "<h3>Rank List</h3><table><tr><th>Rank</th><th>Roll</th><th>Name</th><th>Total</th><th>Avg</th><th>%</th><th>Grade</th></tr>";
    for (var c = 0; c < ranked.length; c++) {
        var s = ranked[c];
        html += "<tr><td>" + s.rank + "</td><td>" + esc(s.roll) + "</td><td class='left'>" + esc(s.name) +
                "</td><td>" + s.total.toFixed(1) + "</td><td>" + s.average.toFixed(2) +
                "</td><td>" + s.percentage.toFixed(2) + "</td><td>" + getGrade(s.average) + "</td></tr>";
    }
    html += "</table>";

    html += "<h3>Subject Statistics</h3><table><tr><th>Subject</th><th>Average</th><th>Highest</th><th>Lowest</th><th>Topper(s)</th></tr>";
    for (var d = 0; d < SUBJECTS.length; d++) {
        var st = stats[SUBJECTS[d]];
        html += "<tr><td>" + SUBJECTS[d] + "</td><td>" + st.average.toFixed(2) + "</td><td>" + st.highest.toFixed(1) +
                "</td><td>" + st.lowest.toFixed(1) + "</td><td>" + esc(st.toppers.join(", ")) + "</td></tr>";
    }
    html += "</table>";

    html += "<h3>Weak Area Detection</h3><table><tr><th>Student</th><th>Lowest subject</th><th>Status</th></tr>";
    for (var e = 0; e < ranked.length; e++) {
        var w = findWeakSubjects(ranked[e]);
        var status = "No subject below " + WEAK_LIMIT;
        var cls = "";
        if (w.weak.length > 0) {
            status = "NEEDS ATTENTION: " + w.weak.join(", ");
            cls = " class='weak'";
        }
        html += "<tr><td class='left'>" + esc(ranked[e].name) + " (" + esc(ranked[e].roll) + ")</td><td>" +
                w.lowest + " (" + ranked[e].marks[w.lowest].toFixed(1) + ")</td><td" + cls + ">" + status + "</td></tr>";
    }
    html += "</table><p>Weak = below " + WEAK_LIMIT + " marks, Failing = below " + PASS_MARK + " marks.</p>";

    box.innerHTML = html;

    // text version for report.txt
    var line = "==============================================================================";
    var out = [];
    out.push(line);
    out.push("                     STUDENT PERFORMANCE ANALYSIS REPORT");
    out.push(line);
    out.push("");
    out.push("Total students: " + ranked.length);
    out.push("Class average: " + classAvg.toFixed(2));
    out.push("Class topper(s): " + toppers.join(", ") + " (" + topAvg.toFixed(2) + ")");
    out.push("");
    out.push("RANK LIST");
    out.push(pad("Rank", 6) + pad("Roll", 8) + pad("Name", 20) + pad("Total", 8, true) + pad("Avg", 8, true) + pad("%", 8, true) + pad("Grade", 7, true));
    for (var f = 0; f < ranked.length; f++) {
        var r = ranked[f];
        out.push(pad(r.rank, 6) + pad(r.roll, 8) + pad(r.name, 20) + pad(r.total.toFixed(1), 8, true) +
                 pad(r.average.toFixed(2), 8, true) + pad(r.percentage.toFixed(2), 8, true) + pad(getGrade(r.average), 7, true));
    }
    out.push("");
    out.push("SUBJECT STATISTICS");
    out.push(pad("Subject", 12) + pad("Average", 9, true) + pad("Highest", 9, true) + pad("Lowest", 9, true) + "   Topper(s)");
    for (var g = 0; g < SUBJECTS.length; g++) {
        var x = stats[SUBJECTS[g]];
        out.push(pad(SUBJECTS[g], 12) + pad(x.average.toFixed(2), 9, true) + pad(x.highest.toFixed(1), 9, true) +
                 pad(x.lowest.toFixed(1), 9, true) + "   " + x.toppers.join(", "));
    }
    out.push("");
    out.push("WEAK AREA DETECTION");
    for (var h = 0; h < ranked.length; h++) {
        var ws = findWeakSubjects(ranked[h]);
        var t = ranked[h].name + " (" + ranked[h].roll + "): lowest in " + ws.lowest + " (" + ranked[h].marks[ws.lowest].toFixed(1) + ")";
        if (ws.weak.length > 0) {
            t += " | NEEDS ATTENTION: " + ws.weak.join(", ");
        } else {
            t += " | no weak subject";
        }
        out.push(t);
    }
    out.push("");
    out.push("Weak = below " + WEAK_LIMIT + " marks, Failing = below " + PASS_MARK + " marks");
    out.push(line);
    lastReportText = out.join("\n") + "\n";
}

function downloadReport() {
    if (lastReportText === "") {
        generateReport();
    }
    if (lastReportText !== "") {
        downloadFile("report.txt", lastReportText, "text/plain");
    }
}


// ---------- start ----------

loadStudents();
makeMarksInputs();
