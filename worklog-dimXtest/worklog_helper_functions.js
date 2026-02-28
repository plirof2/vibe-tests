// Default values - edit this array to change dropdown options
var uniqueSelectValues = [
  "Option1",
  "Option2",
  "Option3",
  "Option4",
  "Option5"
];

// Function to update data-saved-value attribute when selection changes
function updateUniqueSelectSavedValue(selectElement) {
  var currentValue = selectElement.value;
  var savedValueAttribute = selectElement.getAttribute('data-saved-value');
  // Update data-saved-value to match current selection
  selectElement.setAttribute('data-saved-value', currentValue);
}

// Function to populate all UNIQUESELECT dropdowns with only unused values
function refreshUniqueSelects() {
  // Find all UNIQUESELECT dropdowns
  var uniqueSelects = document.querySelectorAll('[data-id="UNIQUESELECT"]');
  if (uniqueSelects.length === 0) {
    return;
  }
  
  // First pass: restore saved values from data-saved-value attributes
  for (var i = 0; i < uniqueSelects.length; i++) {
    var select = uniqueSelects[i];
    var savedValue = select.getAttribute('data-saved-value');
    if (savedValue && savedValue !== "") {
      select.value = savedValue;
    }
  }
  
  // Second pass: validate saved values against current uniqueSelectValues
  for (var i = 0; i < uniqueSelects.length; i++) {
    var select = uniqueSelects[i];
    var savedValue = select.getAttribute('data-saved-value');
    if (savedValue && savedValue !== "") {
      var isValid = uniqueSelectValues.indexOf(savedValue) !== -1;
      if (!isValid) {
        select.value = "";
      }
    }
  }
  
  // Count occurrences of each value across all dropdowns
  var valueCounts = {};
  for (var v = 0; v < uniqueSelectValues.length; v++) {
    valueCounts[uniqueSelectValues[v]] = 0;
  }
  
  for (var i = 0; i < uniqueSelects.length; i++) {
    var value = uniqueSelects[i].value;
    if (value && valueCounts.hasOwnProperty(value)) {
      valueCounts[value]++;
    }
  }
  
  // Populate each dropdown with only unused values
  for (var i = 0; i < uniqueSelects.length; i++) {
    var select = uniqueSelects[i];
    var currentValue = select.value;
    
    // Clear current options
    select.innerHTML = '';
    
    // Add empty option (to clear selection)
    var emptyOption = document.createElement("option");
    emptyOption.value = "";
    emptyOption.text = "-- Empty --";
    select.appendChild(emptyOption);
    
    // Add unused values
    for (var v = 0; v < uniqueSelectValues.length; v++) {
      var value = uniqueSelectValues[v];
      var count = valueCounts[value];
      
      // Show if not used (count == 0) OR if this dropdown has this value selected
      if (count == 0 || value == currentValue) {
        var option = document.createElement("option");
        option.value = value;
        option.text = value;
        if (value == currentValue) {
          option.selected = true;
        }
        select.appendChild(option);
      }
    }
  }
}

// Run on page load
document.addEventListener('DOMContentLoaded', refreshUniqueSelects);

// Fallback: run after window load if DOMContentLoaded didn't trigger
window.addEventListener('load', refreshUniqueSelects);
