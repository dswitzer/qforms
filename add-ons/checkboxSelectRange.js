// track checkbox ranges
qForm.prototype.$registerCheckboxRanges = {};

Field.prototype.createCheckboxRange = function (){
	// if not a checkbox element, cancel request
	if( this.type != "checkbox" ) return false;

	// register the checkbox range
	this.qForm.$registerCheckboxRanges[this.name] = true;
	// add onSetValue event handler
	this.onSetValue = new Function(_functionToString(this.onSetValue, this.pointer + ".refreshCheckboxRange();", true));
	// refresh the checkbox using it's event handler
	this.refreshCheckboxRange();

	// if not an array, then trigger onCheckboxRangeSelection event handler when the field is clicked
	if( !this.obj[0] ){
		$addEvent(this.obj, "onclick", this.pointer + ".onCheckboxRangeSelection(" + this.pointer + ".obj, " + this.pointer + ".obj.checked);", true);
		return false;
	}

	// mark the last checkbox selected
	this.$checkboxPreviousSelect = 0;

	// loop through each checkbox and add the event
	for( var i=0; i < this.obj.length; i++ ){
		$addEvent(this.obj[i], "onclick", this.pointer + ".$checkRangeSelection(event, " + i + ");", true);
		$addEvent(this.obj[i], "onblur", this.pointer + ".$checkboxPreviousSelect = " + i + ";", true);
	}
}

// refresh all the checkbox ranges
qForm.prototype.refreshCheckboxRange = function (){
	// loop through all the checkbox range items
	for( var k in this.$registerCheckboxRanges ){
		// refresh the checkbox
		if( this.$registerCheckboxRanges[k] ) this[k].refreshCheckboxRange();
	}
}

// refresh the checkbox range by invoking the event handler
Field.prototype.refreshCheckboxRange = function (){
	// if not a checkbox element, cancel request
	if( this.type != "checkbox" ) return false;
	

	// if the field is a single element--not in an array
	if( !this.obj[0] ){
		this.onCheckboxRangeSelection(this.obj, this.obj.checked);
	} else {
		for( var i=0; i < this.obj.length; i++ ){
			this.onCheckboxRangeSelection(this.obj[i], this.obj[i].checked);
		}
	}
}

Field.prototype.$checkRangeSelection = function (e, i){
	if( this.type != "checkbox" ) return false;
	var bShiftKey = false;
	// define the high/low values
	var iHigh, iLow;
	// determine whether or not the fields should be checked or unchecked by the status
	// of the current field
	var bSetChecked = this.obj[i].checked;

	// check to see if the shift key was pressed	
	if( window.Event || window.event ){
		if( document.layers ) bShiftKey = ((e.modifiers & Event.SHIFT_MASK) > 0);
		else bShiftKey = e.shiftKey;
	} 
	
	// if the [SHIFT] key isn't pressed or we can't detect the browser, cancel request
	if( !bShiftKey ){
		// trigger the event handler for this method
		this.onCheckboxRangeSelection(this.obj[i], bSetChecked);
		// cancel out of this request
		return false;
	}
	
	// figure out which is the highest and which is the lowest value
	if( this.$checkboxPreviousSelect > i ){
		iHigh = this.$checkboxPreviousSelect;
		iLow = i;
	} else {
		iHigh = i;
		iLow = this.$checkboxPreviousSelect;
	}

	// loop through the select range and update each column
	for( var j=iLow; j <= iHigh; j++ ){
		this.obj[j].checked = bSetChecked;
		this.onCheckboxRangeSelection(this.obj[j], bSetChecked);
	}
}

// the onCheckboxRangeSelection event recieves two arguments:
// 1) a pointer to the element who's checked status has changed
// 2) the checked status (true for checked, false for unchecked)
Field.prototype.onCheckboxRangeSelection = function (e, b){
	return true;
}
	
// define the addEvent(oElement, sEvent, sCmd, bAppend) function
function $addEvent(o, _e, c, _b){
	var e = _e.toLowerCase(), b = (typeof _b == "boolean") ? _b : true, x = (o[e]) ? o[e].toString() : "";
	// strip out the body of the function
	x = x.substring(x.indexOf("{")+1, x.lastIndexOf("}"));
	x = ((b) ? (x + c) : (c + x)) + "\n";
	return o[e] = (!!window.Event) ? new Function("event", x) : new Function(x);
}
