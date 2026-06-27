# Smart Grouping Tool

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A powerful, browser-based, single-page application for intelligently dividing participants into groups based on a sophisticated set of user-defined rules. Ideal for teachers, event organizers, and anyone needing to create balanced and logical groups from a list of people.

## 💡 Motivation

This tool was created to make powerful, rule-based grouping accessible to everyone, especially those without a technical background. It was inspired by the Python program `GroupEng` but is designed to overcome common usability hurdles for non-programmers.

Setting up a Python environment and running scripts can be a significant barrier. Furthermore, `GroupEng` requires data in a CSV format, which can be unfamiliar to many. This tool simplifies everything:

1.  **It's just one file:** All you need is `index.html`. No installation, no command line.
2.  **It uses Excel:** It accepts the `.xlsx` file format that most users already know and use.

While the capabilities are similar to `GroupEng`, this application is a completely new implementation with its own optimization algorithm, built from the ground up for simplicity and ease of use.

## ✨ Key Features

*   **Client-Side Processing:** Your spreadsheet is processed in your browser and is not uploaded by the app. The current single-file build loads open-source libraries from public CDNs, so use a locally vendored copy if you need fully offline operation.
*   **Excel Support:** Simply drag and drop your participant list (`.xlsx`) to get started.
*   **Built-in Excel Guide:** Open the guide in the app to see the required spreadsheet format and download a ready-to-edit sample workbook.
*   **English / Traditional Chinese Interface:** Switch languages in one click. The tool remembers your choice for future visits.
*   **Flexible Grouping Modes:**
    *   Group by a fixed **size** (e.g., 4 members per group), keeping groups close to that target when the total is uneven.
    *   Group by a total **number** of groups.
    *   Define **custom sizes** for each group individually (e.g., 5, 5, 4, 4).
*   **Powerful Rules Engine:** Combine multiple rules to create the perfect grouping:
    *   **Balance:** Make the average of a numeric value (like scores) even across all groups.
    *   **Distribute:** Ensure proportional representation of categories (like gender or department).
    *   **Cluster:** Avoid isolating individuals of a certain type in a group.
    *   **Aggregate:** Strongly prefer specific members to be in the *same* group, with clear conflicts flagged up front.
    *   **Separate:** Strongly prefer specific members to be in *different* groups, with clear conflicts flagged up front.
*   **Advanced Optimization:** Uses a **Simulated Annealing** algorithm to find a near-optimal solution for complex rule sets.
*   **Visual Reporting:** Results are displayed with clear statistics, summaries, and charts to visualize the distribution of members.
*   **Light & Dark Mode:** A modern interface that respects your system preferences and can be toggled manually.
*   **Export Results:** Download the final grouping as a new Excel file with one click.
*   **Zero Installation:** It's a single HTML file. Just download and open it in your browser.

## 🚀 How to Use

1.  **Download:** Download the `index.html` file from this repository.
2.  **Open:** Open the `index.html` file in any modern web browser (like Chrome, Firefox, or Edge).
3.  **Choose Language:** Use the language button in the top-right corner to switch between English and Traditional Chinese.
4.  **Prepare Data:** Open the Excel guide from the upload screen or the question-mark button. You can also download the sample workbook and replace it with your own student data.
5.  **Upload Data:** Drag and drop your Excel file (`.xlsx`) onto the upload zone, or click to select it. Your file must have a header row with column titles.
6.  **Configure:**
    *   Choose your desired **Grouping Mode**.
    *   Select the column that uniquely identifies each person (e.g., "Name" or "ID").
    *   Add and configure rules based on the columns in your data.
    *   Adjust the **Optimization Level**—"Standard" is great for most cases.
7.  **Generate:** Click the "Generate Groups" button.
8.  **Review & Download:** Analyze the results summary and the generated groups. If you're satisfied, click "Download Grouping Results" to get an Excel file.

## 📊 Sample Datasets

Example Excel datasets are provided in [`examples`](examples). Each file can be uploaded directly into the tool. The first row contains column headers, with student records starting on the second row.

The app also includes a smaller built-in sample workbook from the Excel guide. It is generated in the currently selected language.

Chinese samples:

*   [36 students](examples/zh_36_students.xlsx)
*   [96 students](examples/zh_96_students.xlsx)
*   [168 students](examples/zh_168_students.xlsx)
*   [237 students](examples/zh_237_students.xlsx)

English samples:

*   [36 students](examples/en_36_students.xlsx)
*   [96 students](examples/en_96_students.xlsx)
*   [168 students](examples/en_168_students.xlsx)
*   [237 students](examples/en_237_students.xlsx)

## ⚙️ The Rules Engine Explained

The power of this tool lies in its flexible rules, which can be combined to describe the grouping you want.

| Rule        | Purpose                                                                    | Example                                                                                              |
| :---------- | :------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------- |
| **Balance**   | (Numeric) Evens out the average of a numeric column across all groups.     | Balance "Test Score" to create academically heterogeneous groups.                                     |
| **Distribute**| (Categorical) Spreads members of different categories proportionally.      | Distribute "Gender" to ensure a similar male-to-female ratio in each group.                          |
| **Cluster**   | (Categorical) Prevents a single member of a category from being alone.     | Cluster "Club Members" to ensure a group has either zero or at least two members from the same club. |
| **Aggregate** | (Categorical - Strong Preference) Tries to keep members with a specific value in the same group and flags clear conflicts up front. | Aggregate members by "Project ID" so that students working on project `A01` are kept together where possible. |
| **Separate**  | (Categorical - Strong Preference) Tries to keep members with a specific value in different groups and flags clear conflicts up front. | Separate members by "Role" so each group has at most one "Team Leader" where possible.                       |

Aggregate and Separate checks catch clear conflicts, such as a selected Aggregate value being larger than the largest group, or a selected Separate value having more members than groups. They are not a full packing proof for every possible combination of custom group sizes and rules.

## ✅ Checks

Run the lightweight logic checks with:

```bash
node tests/grouping-logic.test.js
```

## 📜 License

This project is licensed under the **MIT License**.

See [LICENSE](LICENSE) for details.
