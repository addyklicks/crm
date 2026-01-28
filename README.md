# Lead Management Board

This project provides a lightweight, drag‑and‑drop CRM board that you can host on GitHub Pages or any static web host. It helps track the progress of leads through various stages—from creation through follow‑up to closure—and includes a dedicated **Notes** section for jotting down comments. The board stores your data locally in the browser so that the information persists across sessions.

## Features

| Feature | Description |
| --- | --- |
| **Drag‑and‑drop columns** | Quickly move leads and notes between predefined stages using drag‑and‑drop. |
| **Add/Edit/Delete** | Create new leads or notes, edit existing entries, or remove items you no longer need. |
| **Sticky notes** | The **Notes** column uses a sticky‑note style with a light yellow background for quick thoughts or reminders. |
| **Local storage persistence** | Your data is stored in your browser’s `localStorage`. Closing and reopening the page restores your board exactly as you left it. |
| **Export** | Download all your current leads and notes as a JSON file with one click. |

## Usage

1. Open `index.html` in your browser. You can do this locally or host the files using GitHub Pages to access the board from any device.
2. Use the **Add Lead** button to create a new lead card. Provide a title and optional details. New leads start in the **Lead Created** column.
3. Use the **Add Note** button to create a sticky note. Notes appear in the **Notes** column.
4. Drag and drop cards or notes between columns to reflect their current status. For example, when you send the first email, drag the card from **Lead Created** to **Initial Email Sent**.
5. Double‑click any card or note to edit its title or details. Use the × icon on a card to delete it.
6. Click **Export Data** to download a `crm-board-export.json` file containing all of your leads and notes. You can later reimport this file by parsing the JSON and placing it into local storage via the browser console if needed.

## Hosting with GitHub Pages

To host your board on GitHub Pages:

1. Create a new repository on GitHub (for example, `crm-board`) and upload the contents of this directory (`index.html`, `style.css`, `script.js`, `README.md`).
2. Enable GitHub Pages in the repository settings, selecting the `main` branch and `/` (root) folder as the source.
3. After a few moments, your board will be accessible at `https://<your-username>.github.io/<repository-name>/`.

## Limitations and Future Enhancements

- **Data persistence across devices:** The current implementation stores data in `localStorage`, which is specific to the browser and device. To share the same board across multiple devices, you could extend the project to save and load data from a backend service or from a file in the repository using the GitHub API.
- **Authentication:** This board does not include authentication. Anyone with the page URL can see the board on a public host.
- **Responsive design:** The layout is optimized for desktops and tablets. On small screens, columns may scroll horizontally.

## Contributing

If you would like to extend or customize this board further—such as adding additional columns, integrating with your email workflow, or connecting to an external database—feel free to fork the repository and modify the code.

## License

This project is provided under the MIT License. See the `LICENSE` file for details.