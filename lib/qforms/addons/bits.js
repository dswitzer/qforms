/******************************************************************************
 qForm JSAPI: Bits Extensions Library

 Author: Dan G. Switzer, II
 Build:  200
******************************************************************************/
// define Field getBits(); prototype
Field.prototype.getBits = function (_b){
	var c = (this.type == "checkbox"), s = (this.type == "select-multiple");

	if( !c && !s && (this.obj.length > 0) ) return alert("This method is only available to checkboxes or select boxes with multiple options.");
	var b = _param(_b, false, "boolean");

	var i = 0;
	// loop through all checkbox elements, and if a checkbox is checked, grab the value
	for( var j=0; j < this.obj.length; j++ ){
		// if the option is checked, then add the 2 ^ i to the existing value
		if( c && this.obj[j].checked ){
			// append the selected value
			i += (b) ? parseFloat(this.obj[j].value) : Math.pow(2, j);
		} else if( s && this.obj.options[i].selected ){
			i += (b) ? parseFloat(this.obj[j].value) : Math.pow(2, j);
		}
	}
	return i;
}

// define Field setBits(); prototype
Field.prototype.setBits = function (_v, _b){
	var c = (this.type == "checkbox"), s = (this.type == "select-multiple");

	if( !c && !s && (this.obj.length > 0) ) return alert("This method is only available to checkboxes or select boxes with multiple options.");
	var v = parseFloat(_param(_v, "0")), b = _param(_b, false, "boolean");

	// loop through all checkbox elements, and if a checkbox is checked, grab the value
	for( var i=0; i < this.obj.length; i++ ){
		// if the bitand returns the same as the value being checked, then the current 
		// checkbox should be checked
		var j = (b) ? parseFloat(this.obj[i].value) : Math.pow(2, i);
		var x = ( (v & j) ==  j);
		if( c ) this.obj[i].checked = x;
		else if( s ) this.obj.options[i].selected = x;
	}
	// if the value provided is greater then the last bit value, return false to indicate an error
	// otherwise return true to say everything is ok
	return (v < Math.pow(2, i));
}

