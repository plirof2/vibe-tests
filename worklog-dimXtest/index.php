<?php
/*
  print <<< HERE
  <Html><head></head><body>
  <table border = "1">
  <tr>
   <th>Class</th>
   <th>date</th>
   <th>entry</th>
   <th>Comments</th>
  </tr>
HERE;
  $delimiter = '|_|';
  $data = file('biblio_ylis_ptA_190304_upToHere.txt');
  foreach ($data as $line){
  $lineArray = explode($delimiter, $line);
  list($Category, $date, $entry, $links) = $lineArray;
  print <<< HERE
   <tr>
   <td>$Category</td>
   <td>$date</td>
   <td>$entry</td>
   <td>$links</td>
   </tr>
HERE;
  } // end foreach
  //print the bottom of the table
  print "</table>";



echo "<hr>";
*/
$show_internal_element_text_outside=false; // show list text outiside select box (for sorting)

require ('biblio_ylhs.php');

?>
<br><a href="NOTES_var.html" target="_blank">NOTES_var.html </a>

<br><a href="FINAL_biblio_ylhs2024-25.txt.html" target="_blank">Παλιά Χρονιά 2024-25 dipe-a-thess 19,72 final </a>
<br><a href="FINAL_biblio_ylhs2023-24.txt.html" target="_blank">Παλιά Χρονιά 2023-24 dipe-a-thess 17,3 final </a>
<br><a href="FINAL_biblio_ylhs2022-23.txt.html" target="_blank">Παλιά Χρονιά 2022-23 dipe-a-thess 109,21 final </a>
<br><a href="FINAL_biblio_ylhs2021-22.txt.html" target="_blank">Παλιά Χρονιά 2021-22 dipe-a-thess28,2-trian final </a>
<br><a href="FINAL_biblio_ylhs2020-21.txt.html" target="_blank">Παλιά Χρονιά 2020-21covid dipe-a-thess101,21 final </a>
<br><a href="FINAL_biblio_ylhs2019-20.txt.html" target="_blank">Παλιά Χρονιά 2019-20covid v-thess final</a>
<br><a href="FINAL_biblio_ylhs2018-19.txt.html" target="_blank">Παλιά Χρονιά 2018-19 dipe-les final </a>

