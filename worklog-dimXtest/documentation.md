# Flat File Database Manager - Documentation

## Overview

This is a PHP flat-file database management system that manages data using text-based storage. Each database entry is stored as a single line in a delimited text file, with field values separated by a delimiter (default: `|_|`).

## Features

### Core Features

| Feature | Description |
|---------|-------------|
| **Flat File Storage** | Data stored in human-readable text files |
| **Multiple Field Types** | STRING, TEXT, LOGICAL, LIST, LINK, DATE, LISTQUARTER, LISTWEEKSSCH |
| **Password Protection** | Optional password for write operations |
| **Content Hash Check** | Prevents concurrent edit data loss |
| **Real-time Filter** | Client-side search/filter functionality |
| **Sortable Tables** | Sort columns by clicking headers |
| **Single/Edit Mode** | Toggle between add-only and full-edit modes |

### Field Types

#### STRING
```
Format: title,STRING,length
Example: Name,STRING,50
Renders: <input type="text" size="50">
```

#### TEXT
```
Format: title,TEXT,columns:rows
Example: Description,TEXT,60:4
Renders: <textarea cols="60" rows="4">
```

#### LOGICAL
```
Format: title,LOGICAL,1,yes_value:no_value
Example: Active,LOGICAL,1,Y:N
Renders: <input type="checkbox" value="Y"> (checked if value matches first option)
```

#### LIST
```
Format: title,LIST,visible_rows,option1:option2:option3
Example: Status,LIST,1,Pending:Approved:Rejected
Renders: <select size="1"><option>...</select>
```

#### LINK
```
Format: title,LINK,length
Example: Website,LINK,60
Renders: <input type="text" size="60"> (with optional LINK display)
```

#### DATE
```
Format: title,DATE,length
Example: Created,DATE,10
Renders: <input type="text" size="10"> (defaults to current date if empty)
```

#### LISTQUARTER
```
Format: title,LISTQUARTER,visible_rows
Example: Quarter,LISTQUARTER,1
Renders: <select> with academic quarters (SepA, SepB, etc.)
```

#### LISTWEEKSSCH
```
Format: title,LISTWEEKSSCH,visible_rows
Example: Week,LISTWEEKSSCH,1
Renders: <select> with school week numbers (37-53 range)
```

#### UNIQUESELECT
```
Format: title,UNIQUESELECT,size (values from worklog_helper_functions.js)
Example: Task,UNIQUESELECT,1
Renders: <select> with unique values only (each value can be used once across all records)
Note: Dropdown values are defined in the `uniqueSelectValues` array in worklog_helper_functions.js
Behavior: Shows "-- Empty --" option to clear the current selection (updates stored value)
```

### Mode: Single Entry vs Edit

#### Configuration

In each entry point file (e.g., `biblio_ylhs.php`), set the default mode:

```php
// Default mode: false = edit mode (all records editable)
//                 true = single entry mode (add only)
$single_entry_mode = false;
```

#### URL Parameters

Override the default mode using URL parameters:

| URL | Effect |
|-----|--------|
| `index.php` | Uses default mode |
| `index.php?single` | Forces single entry mode |
| `index.php?edit` | Forces edit mode |

#### Single Entry Mode

- **Display:** Existing records shown as read-only text
- **New Entry:** Last row shows empty form inputs for new record
- **Submit:** Only appends the new record to file
- **Delete Column:** Kept visible to remove accidentally added empty entries

#### Edit Mode

- **Display:** All records shown as editable form inputs
- **Submit:** Rewrites entire file with all records

#### Redirect Behavior

After successful submit, the page redirects to the current mode URL:
- Single mode → redirects to `?single`
- Edit mode → redirects to `index.php` (or removes `?edit`)

## Configuration Variables

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `$data_file` | Path to data file | `'biblio_ylhs.txt'` |
| `$structure_file` | Path to field definition file | `'biblio_ylhs.def'` |
| `$delimiter` | Field separator (3+ chars unique) | `'\|_\|'` |
| `$skip_lines` | Header lines to skip | `0` |

### Optional Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `$single_entry_mode` | `false` | Default display mode |
| `$password` | `null` | Password for write operations |
| `$show_empty_lines` | `false` | Show empty rows |
| `$add_class_to_element` | `true` | Add field name as CSS class |
| `$show_internal_element_text_outside` | `false` | Show text outside select boxes (helps sorting) |
| `$sorttable_js` | `true` | Enable sortable table headers |
| `$show_logical_header` | `false` | Show checkbox labels |
| `$show_submit_button` | `true` | Show save button |
| `$checkbox_show_submit` | `true` | Require checkbox to enable submit |
| `$content_hash_check` | `true` | Enable concurrent edit detection |

## File Structure

### Entry Point File (`biblio_ylhs.php`)

```php
<?php
$data_file = 'biblio_ylhs.txt';
$structure_file = 'biblio_ylhs.def';
$delimiter = '|_|';
$skip_lines = 0;

$single_entry_mode = false;  // Default mode
// $password = 'secret';     // Uncomment for password protection

include ('flatfile.inc.php');
?>
```

### Field Definition File (`biblio_ylhs.def`)

```
Title,STRING,100
Author,LIST,1,Jones:Smith:Williams
Year,STRING,4
Category,LISTQUARTER,1
Comments,TEXT,60:3
Active,LOGICAL,1,Y:N
Website,LINK,60
```

### Data File (`biblio_ylhs.txt`)

```
Introduction to PHP|LISTQUARTER|1|Joe Jones|2024|Y|http://example.com|_|Book Notes|_|Y
Advanced PHP|LISTQUARTER|1|Sarah Smith|2024|Y|http://example2.com|_|Advanced Topics|_|Y
|_|_|_|_|_|_|_|_|_|  (empty new entry row)
```

## Security Features

### Password Protection

When `$password` is set in the entry point file:
- Form displays password input field
- Submit requires correct password
- Wrong password reloads page with red background

### Content Hash Check

When `$content_hash_check` is enabled (default):
- Each form load includes MD5 hash of current file
- Submit compares submitted hash vs current file hash
- Prevents overwriting concurrent edits from other users/browsers

### Output Escaping

All output uses `htmlspecialchars()` to prevent XSS:
```php
$item = htmlspecialchars(trim($item));
```

### Input Handling

Uses `isset()` checks before accessing `$_POST`/`$_GET`:
```php
if (isset($_POST['submit'])) {
  $value = isset($_POST['fieldname']) ? $_POST['fieldname'] : '';
}
```

## JavaScript Features

### Auto Scrolling

```javascript
window.scrollTo(0, document.body.scrollHeight);
```

### Real-time Filter

Search/filter table rows as you type:
```javascript
function myRTFilterFunction() {
  // Filters table based on input value
}
```

### Change Detection

Unchecks delete checkbox when record is modified:
```javascript
function cdf(theid) {
  document.getElementById('d_e_l_e_t_e['+theid+']').checked = false;
}
```

### Submit Button Control

Shows submit button only when checkbox is checked:
```javascript
checkbox_show_submit_Function() {
  // Toggles submit button visibility
}
```

### UNIQUESELECT Dropdowns

Client-side unique value enforcement for dropdowns:
```javascript
function refreshUniqueSelects() {
  // Filters dropdown options to show only unused values
}
```
To configure options, edit the `uniqueSelectValues` array in worklog_helper_functions.js.
Note: The "-- Empty --" option allows users to clear the current selection (updates stored value).

## Usage Examples

### Basic Database

```php
// mydb.php
<?php
$data_file = 'mydb.txt';
$structure_file = 'mydb.def';
$delimiter = '|_|';
$skip_lines = 0;
$single_entry_mode = false;
include ('flatfile.inc.php');
?>
```

### Read-Only View

```php
// view.php
<?php
$data_file = 'mydb.txt';
$structure_file = 'mydb.def';
$delimiter = '|_|';
$skip_lines = 0;
$show_submit_button = false;
include ('flatfile.inc.php');
?>
```

### Add-Only Mode

```php
// add.php
<?php
$data_file = 'mydb.txt';
$structure_file = 'mydb.def';
$delimiter = '|_|';
$skip_lines = 0;
$single_entry_mode = true;
include ('flatfile.inc.php');
?>
```

### Access as:
- `add.php` - Uses default single mode
- `add.php?edit` - Forces edit mode

## PHP Requirements

- PHP 5.3+ (tested with PHP 8.2)
- `max_input_vars=3000` may need adjustment in php.ini
- File write permissions on data directory

## Limitations

- No automated tests (manual testing required)
- No built-in data validation
- No user authentication (only optional password)
- No native import/export (CSV/JSON export planned)
- No pagination (all records load at once)

## Troubleshooting

### 500 Internal Server Error

1. Check PHP error log
2. Run syntax check: `php -l filename.php`
3. Verify PHP version (8.x removes `get_magic_quotes_gpc()`)

### Concurrent Edit Errors

1. Page may be cached by hosting provider
2. Try `?single` or `?edit` URL to force fresh load
3. Content hash check prevents data loss

### Empty Records After Submit

1. Delete checkbox was left checked
2. Empty records are preserved if `$show_empty_lines = true`

## License

Based on Flat File Database Manager by zubrag.com
