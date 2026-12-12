/******************************************************************************
 qForm JSAPI: Field Extensions Library

 Author: Dan G. Switzer, II
 Build:  200
******************************************************************************/
// make sure the "Functions" library is loaded
qFormAPI.include("functions");

/****************************************************
 define event handlers:
 if function returns false, then event is cancelled
*****************************************************/
// Field onDependency() event handler
Field.prototype.onDependency = function(b){ return b };

// Field setMaxLength() method
Field.prototype.setMaxLength = function (l, _f){
	if( this.getType() != "text" ) return alert("This method is only available to text elements.");
	var f = _param(_f, null, "string");
	this.$maxLength.length = _param(arguments[0], null, "number");
	this.$maxLength.focusTo = f;
	if( f != null ) this.qForm[f].$maxLength.focusToOnDelete = this.name;
//	alert(this.obj.maxLength);
	// ns4 = undefined | undefined
	// ie6 = number | 2147483647
	// moz = number | -1
	// op7 = number | -1
	// op5 = number | undefined
	this.obj.maxLength = this.$maxLength.length;
	this.addEvent("onkeyup", "return " + this.pointer + ".checkKeyPress(event);");
}

// Field checkKeyPress() method
Field.prototype.checkKeyPress = function (_e){
	var l = this.$maxLength.length, v = this.obj.value, k = (window.Event) ? _e.which : window.event.keyCode, o = _t(this.$lastEventValue, "string") ? this.$lastEventValue : "";
	this.$lastEventValue = String(v);
	if( _t(l, "number") && (o.length != v.length || v.length > l) ){
		var f = this.$maxLength.focusTo;
		if( v.length == l ){
			if( typeof f == "string" ) this.qForm[f].select();
		} else if( v.length == 0 && (_t(this.$maxLength.focusToOnDelete, "string") && this.$maxLength.focusToOnDelete.length > 0) ){
			this.qForm[this.$maxLength.focusToOnDelete].select();
		} else if( v.length > l ){
			this.obj.value = v.substring(0,l);
		}
	}
}

// define Field resetLast(); prototype
Field.prototype.resetLast = function (){
	return this.setValue(this.lastValue, null, false);
}

// define Field toUpperCase(); prototype
Field.prototype.toUpperCase = function (){
	return this.setValue(this.getValue().toUpperCase(), null, false);
}

// define Field toLowerCase(); prototype
Field.prototype.toLowerCase = function (){
	return this.setValue(this.getValue().toLowerCase(), null, false);
}

// define Field ltrim(); prototype
Field.prototype.ltrim = function (){
	return this.setValue(_ltrim(this.getValue()), null, false);
}

// define Field rtrim(); prototype
Field.prototype.rtrim = function (){
	return this.setValue(_rtrim(this.getValue()), null, false);
}

// define Field trim(); prototype
Field.prototype.trim = function (){
	return this.setValue(_trim(this.getValue()), null, false);
}

// define Field compare(); prototype
Field.prototype.compare = function (f){
	return (this.getValue() == this.qForm[f].getValue());
}

// define Field mirrorTo(); prototype
Field.prototype.mirrorTo = function (n){
	// test to see if the object is qForm object
	var s, b = ( n.indexOf(".") > -1 ) ? (instanceOf(eval(n.substring(0,n.indexOf('.'))), qForm)) : false;

	// if it's a qForm object, then set the value of the field to the current field when updated
	if( b ) s = n  + ".setValue(" + this.pointer + ".getValue()" + ", null, false);";
	// otherwise, set the local variable
	else s = n  + " = " + this.pointer + ".getValue();";
	
	// add an onblur event so that when the field is updated, the requested field
	// is updated with the value
	this.addEvent(_getEventType(this.type), s, false);
	return true;
}

// dependencies
qForm.prototype.initDependencies = function (){
	for( var k in this.$dependencies ) this[k].enforceDependency();
}
qForm.prototype.$dependencies = {};

// define Field createDependencyTo(); prototype
Field.prototype.createDependencyTo = function (f, _c){
	var c = _param(_c, null);
	var x = this.qForm.$pointer + "['" + f + "']";
	if( !_t(this.qForm[f], "field") ) return alert("The " + f + " field does not exist. The dependency \nto " + this.name + " can not be created.");

	// if a condition was supplied, then create the function	
	if( c != null ){
		if( c.indexOf("this.") == -1 ) c = "(this.value == \"" + c + "\")";
		c = new Function("return " + c);
	} else c = "null";
	
	// add an onblur event so that when the field is updated, the requested field
	// is updated with the value
	if( this.qForm[f].$queue.dependencies.length == 0 ) this.qForm.$dependencies[f] = this.qForm[f].addEvent(_getEventType(this.qForm[f].type), x + ".enforceDependency();", false);
	this.qForm[f].$queue.dependencies[this.qForm[f].$queue.dependencies.length] = new Function("return " + x + ".isDependent('" + this.name + "', " + String(c) + ");");
	return true;
}

// *this is an internal method that should only be used by the API*
// define Field isDependent(); prototype
Field.prototype.isDependent = function (f, c){
	var b;
	this.value = this.getValue();
	
	// if the current field is empty or not equal to the specified value, then the 
	// dependent field is not required, otherwise the dependency is enforced
	if( c == null ) b = (this.isNotEmpty() || this.required);
	else b = c.apply(this);

	// return both the field and the result as associative array
	return { field: f, result: b }
}

// *this is an internal method that should only be used by the API*
// define Field enforceDependency(); prototype
Field.prototype.enforceDependency = function (_e){
	var e = _t(_e, "array") ? _e : [], c = {}, r = {}, x = false;;

	// loop through all the dependency and run each one
	for( var i=0; i < this.$queue.dependencies.length; i++ ){
		var s = this.$queue.dependencies[i]();
		// keep a unique list of field checked
		if( !c[s.field] ) c[s.field] = true;
		// keep a unique list of fields that now should be required
		if( s.result && !r[s.field] ) r[s.field] = true;
	}
	// loop through the array skipping the first and last elements
	for( var k in c ){
		// determine if the field is required
		x = (r[s.field] == true);
		this.qForm[k].setDependency(x, x.extraArgument);
		this.onDependency(x);
		// now go check the dependencies for the field whose required status was changed
		// if the dependency rules for the field have already been run, then don't run
		// them again
		if( !e.itemExists(k) ) this.qForm[k].enforceDependency(e.concat(s.field));
	}
	return true;
}

Field.prototype.setDependency = function (b){
	this.required = b;
}

// define Field location(); prototype
Field.prototype.location = function (_t, _k){
	var t = _param(_t, "self"), k = _param(_k);
	// if the current field is disabled or locked, then kill the method
	if( this.isLocked() || this.isDisabled() ) return this.setValue(k, null, false); 

	var v = this.getValue();
	this.setValue(k, null, false);
	// if the value isn't equal to the key, then don't relocate the user
	if( v != k ) eval(target + ".location = v");
	return true;
}

// define Field format(); prototype
Field.prototype.format = function (m, _t){
	var t = _param(_t, "numeric").toLowerCase();
	this.validate = true;
	this.validateFormat(m, t);
	return true;
}

// define the default properties for the sort
qFormAPI.sortOptions = {order: "asc", byText: true};

// define Field makeContainer(); prototype
Field.prototype.makeContainer = function (_c){
	var c = (this.name + (_t(_c, "string") ? "," + _c : "")).toLowerCase();
	this.container = true;
	this.defaultValue = this.getValue();
	this.lastValue = this.defaultValue;
	this.dummyContainer = false;
	this.boundContainers = c.split(",");
	var k = {};

	// copy objects from the select box into the container object
	for( var i=0; i < this.obj.length; i++ ) k[this.obj.options[i].value] = this.obj.options[i].text;

	qFormAPI.containers[this.qForm.$name + ":" + this.name.toLowerCase()] = k;
	return true;
}

// define Field populate(); prototype
Field.prototype.populate = function (o, _r, _s, _p){
	// if the current field is disabled or locked, then kill the method
	if( this.isLocked() || this.isDisabled() ) return false; 

	var r = _param(_r, true, "boolean"), s = _param(_s, false, "boolean"), p = _param(_p, null, "object");

	if( this.getType() != "select" ) return alert("This method is only available to select boxes.");
	
	// clear the select box
	if( r ) this.obj.length = 0;
	
	// if prefixing options
	if( !!p ) for( var k in p ) this.obj.options[this.obj.length] = new Option(p[k], k);

	// populate the select box
	for( k in o ) this.obj.options[this.obj.length] = new Option(o[k], k);
	
	// if the user wishes to sort the options in the select box
	if( s ) _sortOptions(this.obj, qFormAPI.sortOptions.order, qFormAPI.sortOptions.byText);
	return true;
}

// define Field transferTo(); prototype
Field.prototype.transferTo = function (f, s, t, i, r){
	// if the current field is disabled or locked, then kill the method
	if( this.isLocked() || this.isDisabled() ) return false; 
	return _transferOptions(this.obj, this.qForm[f].obj, s, t, i, r);
}

// define Field transferFrom(); prototype
Field.prototype.transferFrom = function (f, s, t, i, r){
	// if the current field is disabled or locked, then kill the method
	if( this.isLocked() || this.isDisabled() ) return false; 
	return _transferOptions(this.qForm[f].obj, this.obj, s, t, i, r);
}

// define Field moveUp(); prototype
Field.prototype.moveUp = function (){
	// if the current field is disabled or locked, then kill the method
	if( this.isLocked() || this.isDisabled() || this.getType() != "select" ) return false; 
	
	var o = this.obj.options;
	// rearrange
	for( var i=1; i < this.obj.length; i++ ) if( o[i].selected ) _swapOptions(o[i], o[i-1]);

	return true;
}

// define Field moveDown(); prototype
Field.prototype.moveDown = function (){
	// if the current field is disabled or locked, then kill the method
	if( this.isLocked() || this.isDisabled() || this.getType() != "select" ) return false; 
	
	var o = this.obj.options;
	// rearrange
	for( var i=this.obj.length-2; i > -1; i-- ) if( o[i].selected ) _swapOptions(o[i+1], o[i]);

	return true;
}

