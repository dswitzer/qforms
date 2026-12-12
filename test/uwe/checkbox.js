 /******************************************************************************
 qForm JSAPI: Checkbox Extension Library
             
 Author  : uwe kristmann
 Build   : 1
 Purpose : 1) toggle a GROUP of Checkboxes via another Checkbox or a Button.
           2) validate at-least-one-must-be-checked-rule on a group of 
              checkboxes. 
 ******************************************************************************/
 // 1)
 // prototype setGROUP 
 // s : commaseparated String
 Field.prototype.setGROUP = function (s) {
  this.GROUP=s.split(",");
 }
 //////////////////////////////////////////////////////////////////////////////
 // prototype getGROUP 
 // i : return GROUP-Property for Checkbox i.
 Field.prototype.getGROUP = function (i) {
  return this.GROUP[i];
 } 
 //////////////////////////////////////////////////////////////////////////////
 // prototype setControl
 // n : name of QForm-variable
 // o : Object Control
 // g : GROUP-id
 // a : appending Event
 // only 4 checkbox-controls   
 Field.prototype.setControl= function (n,o,g,a) {
  o.addEvent("onClick","toggleCheckboxes("+n+"."+this.name+","+g+")",typeof a=="undefined"?true:a);
 } 	
 //////////////////////////////////////////////////////////////////////////////
 // toggles Checkboxes 
 //  o  : Object HTMLCollection 
 //  g  : GROUP-id
 // [c] : Object CTRL  
 // note: the control using this function can be a checkbox or a button.
 //       if its a checkbox use <toggleCheckboxes(o,g,this)> to toggle
 //	  the GROUP and the control.
 //       if its a button use <toggleCheckboxes(o,g)> , there is no
 //	  button.checked Property.
 function toggleCheckboxes(o,g,c) {      
   for (var i=0;i<o.obj.length;i++) 
    if ( typeof c == "undefined" )	   
     o.getGROUP(i)==g?o.obj[i].checked=!o.obj[i].checked:o.obj[i].checked;        
    else    
      o.getGROUP(i)==g?o.obj[i].checked=c.checked:o.obj[i].checked;    	  	       
 }
 //////////////////////////////////////////////////////////////////////////////
 // reset all Checkboxes 
 // o : Object HTMLCollection 
 function resetAllCheckboxes(o) {  
   for (var i=0;i<o.obj.length;i++)    
    o.obj[i].checked=false;  
 }
 //////////////////////////////////////////////////////////////////////////////
 // 2)
 // at least one Checkbox must be checked
 function __isAtLeastOne() {
  var bChecked = false;
  for (var i=0;i<this.obj.length;i++) 
    if (this.obj[i].checked)  bChecked=true; 
  if (!bChecked) 
   this.error = " Sie müssen mindestens eine der Checkboxen " 
                + this.description + " wählen! ";           
 }
 _addValidator("isAtLeastOneCheckbox", __isAtLeastOne,true);
 ////////////////////////////////////////////////////////////////////////////// 