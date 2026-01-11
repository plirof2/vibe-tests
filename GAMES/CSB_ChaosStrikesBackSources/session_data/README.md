# Quick Resume Guide

## To resume conversion in a new session:

1. Use this exact prompt:

```
I want to continue the C++ to JavaScript conversion of the CSB (Chaos Strikes Back) game.

Please read the following files to understand the current progress:
1. Read /opt/lampp/htdocs/img/CSB_ChaosStrikesBackSources/0_CSB_JS_plan.md
2. Read /opt/lampp/htdocs/img/CSB_ChaosStrikesBackSources/session_data/last_progress.json
3. Read /opt/lampp/htdocs/img/CSB_ChaosStrikesBackSources/session_data/current_batch.txt
4. Read /opt/lampp/htdocs/img/CSB_ChaosStrikesBackSources/session_data/notes.md
5. Read /opt/lampp/htdocs/img/CSB_ChaosStrikesBackSources/session_data/converted_files.json

Based on these files:
- Tell me the last file that was converted
- Show me the current conversion status (total progress)
- Tell me the next 3-4 files to convert
- Read the C++ source files for the next batch
- Create the JavaScript equivalent files
- Update all session_data files with the new progress
```

## File Locations

| File | Path |
|------|------|
| Main Plan | `0_CSB_JS_plan.md` |
| Progress | `session_data/last_progress.json` |
| Current Batch | `session_data/current_batch.txt` |
| Notes | `session_data/notes.md` |
| Issues | `session_data/issues.log` |
| Converted Files | `session_data/converted_files.json` |
| Test Results | `session_data/test_results.json` |

## Current Status

- **Last Updated**: 2026-01-10
- **Batch**: 0 (Planning Complete)
- **Progress**: 0/48 files converted (0%)
- **Next Batch**: Batch 1 - Project Setup + Types

## Next Steps

See `0_CSB_JS_plan.md` for complete conversion plan.
