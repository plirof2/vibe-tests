# AGENTS.md

This document provides guidelines for agentic coding agents operating in this repository.

## Project Overview

This is a PHP flat-file database management system. The application manages bibliographic data using text-based storage with a custom PHP interface for viewing and editing records. Key files:
- `flatfile.inc.php` - Core database engine (478 lines)
- `biblio_ylhs.php` - Configuration and entry point
- `biblio_ylhs.def` - Database schema definition
- `biblio_ylhs.txt` - Data storage (flat file)
- `sorttable.js` - Client-side table sorting

## Build/Lint/Test Commands

### PHP Syntax Check
```bash
php -l flatfile.inc.php
php -l biblio_ylhs.php
php -l index.php
php -l show_filter.php
```

### Run All Syntax Checks
```bash
for f in *.php; do php -l "$f"; done
```

### Single File Test (Manual)
1. Access the PHP file via a web server (XAMPP/LAMP)
2. Verify HTML output renders correctly
3. Test form submissions for data integrity
4. Check JavaScript functionality in browser console

### No Automated Tests
This legacy codebase has no automated test framework. Manual testing is required for any changes.

## Code Style Guidelines

### General Principles
- This is legacy PHP code (pre-modern frameworks)
- Prioritize compatibility with PHP 5.x - 7.x features
- Do not introduce Composer dependencies
- Maintain existing function signatures when modifying

### Formatting
- Indentation: 3 spaces (not tabs)
- Brace style: K&R (opening brace on same line)
- Line length: Soft wrap at ~120 characters
- No enforced PSR standards (legacy codebase)

### Naming Conventions
- Variables: `$camelCase` for new code, `$snake_case` acceptable for consistency
- Functions: `$camelCase()` (e.g., `stripslashes_deep`)
- Constants: `UPPER_CASE_WITH_UNDERSCORES`
- Classes: Not used in this codebase
- File names: lowercase with underscores (e.g., `flatfile.inc.php`)

### Types
- PHP loosely typed - no type hints required
- Use `isset()` before accessing array elements (critical for security)
- Use `empty()` for validation checks
- Explicit type conversion when needed: `(string)`, `(int)`, `(array)`

### Error Handling
- Use `isset()` checks instead of `empty()` for form inputs
- Return early on errors: `if (condition) { return; }` or `exit(1);`
- Display errors inline (legacy pattern): `echo "<h1>Error</h1>";`
- Never expose sensitive data in error messages
- Use `md5_file()` for content hash verification (existing pattern)

### Security
- Always escape output: `htmlspecialchars(trim($item))`
- Validate form inputs before processing
- Use `$_POST` and `$_GET` with `isset()` checks
- Content hash check prevents concurrent edit data loss (line 88, 143-150)
- Password protection for write operations (line 86-87, 120-141)

### HTML/JavaScript
- Inline JavaScript acceptable for this legacy codebase
- Use `document.getElementById()` for DOM manipulation
- Escape dynamic values in JavaScript: `echo '... name="'.$name.'[...]" ...'`
- Maintain `onchange` handlers for form tracking

### Imports/Includes
- Use `require` for required files: `require ('biblio_ylhs.php');`
- Use `include` for optional files: `include ('flatfile.inc.php');`
- Relative paths: `include ('filename.php')` (no `./` prefix)

### Database/File Operations
- Use `$delimiter` variable for field separation (default: `|_|`)
- Read file: `$data = file($data_file);`
- Write file: `$f = fopen($data_file,'w+');`
- Always check file handle: `if ($f) { ... }`
- Close files: `fclose($f);`

### Comments
- Block comments for major sections (see lines 3-26 in flatfile.inc.php)
- Inline comments for non-obvious logic
- Date-format comments: `// YYMMDD` for change tracking
- TODO comments acceptable for known issues

## Adding New Features

### New Field Types
Extend the `switch` statement in `flatfile.inc.php` (line 262):
```php
case 'NEWTYPE':
  // implementation
  break;
```

### New Database Files
1. Create `.def` file with field definitions
2. Create PHP entry point following `biblio_ylhs.php` pattern
3. Set `$data_file`, `$structure_file`, `$delimiter`, `$skip_lines`

### Modifying Existing Behavior
- Test changes via web interface after syntax check
- Preserve backward compatibility with existing data files
- Document breaking changes in commit message

## Environment Notes
- Timezone: Europe/Athens (set in flatfile.inc.php:2)
- Character encoding: UTF-8
- Input vars: May need `max_input_vars=3000` in php.ini
