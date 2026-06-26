# Company Directory

> A responsive CRUD directory for managing company personnel, departments, and office locations.

Company Directory is a PHP, MySQL, and JavaScript web app designed for maintaining a simple internal staff directory. It provides a Bootstrap-based interface for browsing, searching, filtering, creating, editing, and deleting personnel records, departments, and locations.

The README structure is inspired by Bane Sullivan's guide to writing useful project documentation: <https://github.com/banesullivan/README>.

## Highlights

- Manage personnel, departments, and locations from one browser-based interface.
- Search across active table data and filter personnel by department or location.
- Add and edit records through focused Bootstrap modals.
- Prevent unsafe deletes when a department has assigned personnel or a location has assigned departments.
- Detect duplicate department and location names before inserting or updating records.
- Seed the app quickly with the included `companydirectory.sql` database dump.

## Overview

This project is a small company directory application built for a local Apache/PHP/MySQL stack such as XAMPP. The frontend uses HTML, Bootstrap, Font Awesome, jQuery, and custom JavaScript. The backend exposes PHP endpoints that return JSON data from a MariaDB/MySQL database.

The application is organized around three primary records:

- `personnel`: employees with names, job titles, email addresses, and departments.
- `department`: business units connected to locations.
- `location`: office locations that can contain one or more departments.

### Author

Created by Oluwadara Adesoji.

## Tech Stack

- HTML5
- CSS3
- Bootstrap 5
- Font Awesome
- JavaScript
- jQuery
- PHP
- MySQL or MariaDB
- XAMPP-compatible Apache environment

## Requirements

- Apache with PHP enabled
- MySQL or MariaDB
- PHP `mysqli` extension
- A modern web browser
- Internet access for the Bootstrap and Font Awesome CDN assets

The default database settings are defined in `libs/php/config.php`:

```php
$cd_host = "127.0.0.1";
$cd_port = 3306;
$cd_dbname = "companydirectory";
$cd_user = "root";
$cd_password = "";
```

Update these values if your local MySQL user, password, host, or database name differs.

## Installation

1. Place the project in your web server document root.

   For XAMPP on macOS, this project is expected to live somewhere like:

   ```text
   /Applications/XAMPP/xamppfiles/htdocs/company-directory
   ```

2. Start Apache and MySQL from XAMPP.

3. Create a database named `companydirectory`.

4. Import the database dump:

   ```bash
   mysql -u root companydirectory < libs/sql/companydirectory.sql
   ```

   If your MySQL user requires a password, use:

   ```bash
   mysql -u root -p companydirectory < libs/sql/companydirectory.sql
   ```

5. Open the app in your browser:

   ```text
   http://localhost/company-directory/
   ```

## Usage

Use the tabs to switch between personnel, departments, and locations.

- Search: type into the search field to filter the active table.
- Refresh: reload the active table from the database.
- Filter: filter personnel by department and/or location.
- Add: create a new employee, department, or location depending on the active tab.
- Edit: use the pencil button beside a row.
- Delete: use the trash button beside a row.

Departments cannot be deleted while personnel are assigned to them. Locations cannot be deleted while departments are assigned to them.

## Project Structure

```text
company-directory/
|-- assets/                 # Favicons and touch icons
|-- css/
|   `-- style.css           # Custom layout and table styling
|-- js/
|   |-- jquery-2.2.3.min.js # Local jQuery dependency
|   `-- script.js           # App state, AJAX, rendering, modals, validation
|-- libs/
|   |-- php/                # JSON API endpoints and database config
|   `-- sql/
|       `-- companydirectory.sql
`-- index.html              # Main application UI
```

## PHP Endpoints

The frontend calls the PHP endpoints in `libs/php/` using AJAX.

| Endpoint | Purpose |
| --- | --- |
| `getAll.php` | Retrieve personnel with department and location details. |
| `getAllDepartments.php` | Retrieve all departments and their locations. |
| `getAllLocations.php` | Retrieve all locations and department counts. |
| `getPersonnelByID.php` | Retrieve one personnel record for editing. |
| `getDepartmentByID.php` | Retrieve one department record for editing. |
| `getLocationByID.php` | Retrieve one location record for editing. |
| `insertPersonnel.php` | Add a personnel record. |
| `insertDepartment.php` | Add a department and reject duplicates. |
| `insertLocation.php` | Add a location and reject duplicates. |
| `updatePersonnelByID.php` | Update a personnel record. |
| `updateDepartmentByID.php` | Update a department and reject duplicates. |
| `updateLocationByID.php` | Update a location and reject duplicates. |
| `checkDepartmentUse.php` | Count personnel assigned to a department. |
| `checkLocationUse.php` | Count departments assigned to a location. |
| `deletePersonnelByID.php` | Delete a personnel record. |
| `deleteDepartmentByID.php` | Delete a department when it is not in use. |
| `deleteLocationByID.php` | Delete a location when it is not in use. |

## Database

The included SQL dump creates and seeds three tables:

- `personnel`
- `department`
- `location`

The seed data includes 100 personnel records, 12 departments, and 5 locations. Department and location names are constrained to be unique.

## Development Notes

- Client-side validation is handled in `js/script.js`.
- Server responses use a consistent JSON structure with a `status` object and optional `data`.
- The app expects to be served by Apache/PHP. Opening `index.html` directly from the filesystem will not run the PHP endpoints.
- Database credentials in `libs/php/config.php` are intended for local development. Use a dedicated database user and stronger credentials outside a local environment.

## Possible Updates

- Add authentication so only authorized users can view or modify directory data.
- Add user roles, such as read-only users and administrators.
- Move database credentials into environment variables or an ignored local config file.
- Add server-side validation for all required fields, email formats, and allowed name characters.
- Add pagination or server-side search for larger personnel datasets.
- Add automated tests for PHP endpoints and core JavaScript table behavior.
- Add audit logging for create, update, and delete actions.
- Add database foreign keys between personnel, departments, and locations.
- Add production build guidance for hosting outside XAMPP.
- Vendor or pin frontend dependencies locally to reduce CDN availability risk.

## Security Considerations

- The current `root` database user with an empty password is suitable only for local development. Use a dedicated least-privilege MySQL user for shared, staging, or production environments.
- The app does not currently include login, sessions, or authorization checks. Anyone who can access the app can use the available CRUD endpoints.
- Client-side validation improves the user experience but should not be treated as a security boundary. Validate and sanitize submitted data again in PHP before writing to the database.
- PHP error messages can expose database details. Avoid returning raw exception messages to users in production.
- Add CSRF protection before exposing write endpoints beyond a local environment.
- Add output escaping consistently when rendering database values in HTML to reduce cross-site scripting risk.
- Serve the app over HTTPS when deployed outside localhost.
- Keep PHP, MariaDB/MySQL, Bootstrap, Font Awesome, jQuery, and XAMPP components updated with security patches.
- Restrict direct access to backups, SQL dumps, and configuration files on deployed servers.
- Review file and directory permissions so the web server can read required files without giving broad write access.

## Manual Test Checklist

- Load the personnel table successfully.
- Search personnel by name, department, location, and email.
- Filter personnel by department and location.
- Add, edit, and delete a personnel record.
- Add and edit a department.
- Confirm duplicate department names are rejected.
- Confirm departments assigned to personnel cannot be deleted.
- Add and edit a location.
- Confirm duplicate location names are rejected.
- Confirm locations assigned to departments cannot be deleted.

## Feedback and Contributing

Issues, improvements, and pull requests are welcome. Useful contributions include bug fixes, accessibility improvements, UI refinements, validation hardening, and additional test coverage.
