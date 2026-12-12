/******************************************************************************
 qGroup Object
******************************************************************************/
function __qG(){
	this.instances=0;
	this.objects = {};
}
qGroupAPI = new __qG();


// define qGroup(qForm, sFields, sConcatWith) object
function qGroup(q, f, _c){
	this.qForm = q;
	this.concatWith = _param(_c, ",", "string");

	this.id = ++qGroupAPI.instances;
	qGroupAPI.objects[this.id] = this;
	this.pointer = "qGroupAPI.objects['" + this.id + "']";

	this.init(f);
}

/****************************************************
 define event handlers:
 if function returns false, then event is cancelled
*****************************************************/
qGroup.prototype.onInitialize = function (){ return true; }
qGroup.prototype.onReset = function (){ return true; }
qGroup.prototype.onGetValue = function (sValue){ return true; }
qGroup.prototype.onSetValue = function (sValue){ return true; }
qGroup.prototype.onCSSChange = function (bOn){ return true; }

// Field init() method
qGroup.prototype.init = function (f){
	var f = _param(arguments[0], "", "string").toArray(",");
	this.fields = [];
	
	// add the fields to the group
	for( var i=0; i < f.length; i++ ) this.addField(f[i]);
	
	this.onInitialize();
}

qGroup.prototype.addField = function (f){
	// check to make sure you're adding a unique field
	for( var i=0; i < this.fields.length; i++ ) if( this.fields[i].name == f ) return false;

	this.fields[this.fields.length] = this.qForm[f];
	return true;
}

qGroup.prototype.removeField = function (f){
	for( var i=0; i < this.fields.length; i++ ){
		if( this.fields[i].name == f ){
			this.fields.splice(i,1);
			return true;
		}
	}
	return false;
}

qGroup.prototype.applyCSS = function (_b){
	this.onCSSChange(b);
	return true;
}

// qGroup reset() method
qGroup.prototype.reset = function (){
	// loop through all the fields and reset the value
	for( var i=0; i < this.fields.length; i++ ) this.fields[i].reset();
	// run the onReset event
	this.onReset();
}

// qGroup getValue(sTempConcatWith) method
qGroup.prototype.getValue = function (_c){
	var v = [], n = "", c = _param(_c, this.concatWith, "string");
	
	// get all the values
	for( var i=0; i < this.fields.length; i++ ) v[v.length] = this.fields[i].getValue();
	
	n = v.join(c);
	this.onGetValue(n);
	return n;
}

// qGroup setValue(sValue, bReset, doEvents) method
qGroup.prototype.setValue = function (v, _r, _e){
	var a = v.split(this.concatWith);

	// loop through the values and set the cooresponding fields
	for( var i=0; i < a.length; i++ ) this.fields[i].setValue(a[i], _r, _e);
}

// qGroup resetLast(); prototype
qGroup.prototype.resetLast = function (){
	// loop through all the fields and reset the last value
	for( var i=0; i < this.fields.length; i++ ) this.fields[i].setValue(this.fields[i].lastValue, null, false);
	return true;
}

// qGroup mirrorTo(); prototype
qGroup.prototype.mirrorTo = function (n){
	// test to see if the object is qForm object
	var s, b = ( n.indexOf(".") > -1 ) ? (instanceOf(eval(n.substring(0,n.indexOf('.'))), qForm)) : false;

	// if it's a qForm object, then set the value of the field to the current field when updated
	if( b ) s = n  + ".setValue(" + this.pointer + ".getValue()" + ", null, false);";
	// otherwise, set the local variable
	else s = n  + " = " + this.pointer + ".getValue();";
	
	// add an onblur event so that when the field is updated, the requested field
	// is updated with the value
	for( var i=0; i < this.fields.length; i++ ) this.fields[i].addEvent(_getEventType(this.fields[i].type), s, false);
	return true;
}


/******************************************************************************
 Group Validation Mechanism
******************************************************************************/
// qGroup required(bRequired) method
qGroup.prototype.required = function (_b){
	var b=_param(_b, true, "boolean");

	// set the required property of each field 
	for( var i=0; i < this.fields.length; i++ ) this.fields[i].required = b;

	return true;
}

// qGroup optional() method
qGroup.prototype.optional = function (){
	return this.required(false);
}