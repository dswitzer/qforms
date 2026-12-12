/******************************************************************************
 qForm JavaScript API

 Author: Dan G. Switzer, II
 Date:   December 10, 2000
 Build:  2.00.400

 Description:
 This library provides a API to forms on your page. This simplifies retrieval
 of field values by providing methods to retrieve the values from fields,
 without having to do complicate coding.

 To contribute money to further the development of the qForms API, see:
 http://www.pengoworks.com/qForms/donations/

 GNU License
 ---------------------------------------------------------------------------
 This library provides common methods for interacting with HTML forms
 Copyright (C) 2001  Dan G. Switzer, II

 This library is free software; you can redistribute it and/or
 modify it under the terms of the GNU Lesser General Public
 License as published by the Free Software Foundation; either
 version 2.1 of the License, or (at your option) any later version.

 This library is distributed in the hope that it will be useful,
 but WITHOUT ANY WARRANTY; without even the implied warranty of
 MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the GNU
 Lesser General Public License for mser details.
 You should have received a copy of the GNU Lesser General Public
 License along with this library; if not, write to the Free Software
 Foundation, Inc., 59 Temple Place, Suite 330, Boston, MA  02111-1307  USA
******************************************************************************/


/******************************************************************************
 qForm API Initialization
******************************************************************************/
// define _q object
function _q(){
	// build number
	this.version = "2.00.400";
	// does the browser support getElementById method
	this.w3c = (document.getElementById)
	// # of qForm instances
	this.instances = 0;
	// hold references to all the qForm objects
	this.objects = {};
	// path where the external components are found
	this.librarypath = "";
	// default modules to load when the wildcard ("*") is specified
	this.modules = ["field", "functions", "validation"];
	// queue items
	this.queue = {
		"qForm": {
			"oninit": [],
			"onsubmit": [],
			"onreset": [],
			"onaddfield": [],
			"onremovefield": []
		},
		"Field": {
			"oninit": [],
			"onclick": [],
			"onfocus": [],
			"onblur": [],
			"ondisabledfocus": [],
			"onreset": [],
			"ongetvalue": [],
			"onsetvalue": [],
			"oncsschange": []
		}
	};
	// name of the modules that have been loaded, libraries will not be loaded more then once
	this.packages = {};
	// list of validators that are availabe
	this.validators = {};
	// this contains a list of the original contents of a container,
	// when the setValue() method is used on a container, then the
	// containers object is checked to see if the key exists
	this.containers = {};
	// background color style to use when a form field validation
	// error has occurred **DEPRECIATED**
	this.errorColor = null;
	// text color to use for labels
	this.styles = {
		"field": {
			"backgroundColor": "red"
		},
		"label": {
			//"color": "red"
		}
	};
	this.$labelsInit = false;
	// this specifies whether or not to use error color coding
	// (by default browser that support it use it)
	this.useErrorColorCoding = (document.all || this.w3c);
	// specifies whether all qForm objects should be validated
	// upon a form submission, or just the form being submitted. By default
	// only the form being submitted is validated.
	this.validateAll = false;
	// specifies whether or not a form can be submitted if validation
	// errors occurred. If set to false, the user gets an alert box, if set to true, the user receives a confirm box.
	this.allowSubmitOnError = false;
	// place holder for the number of custom validators that
	// have been initialized
	this.customValidators = 0;
	// specify whether the reset method should be run when the form object is initialized
	this.resetOnInit = false;
	// determine whether to show status bar messages
	this.showStatusMsgs = true;
	this.coreapi = {
		compatibility: true,
		field: true,
		functions: true,
		groups: true,
		validation: {
			doInclude: ((!_t(window.$qdoLoadValidationAPI, "undefined")) ? window.$doLoadValidationAPI : true),
			included: false
		},
		language: {
			type: ((!_t(window.$language, "undefined")) ? window.$language : "en"),
			included: false
		}
	}
	this.lang = {};
	this.translation = {};
	return true;
}
qFormAPI = new _q();


/****************************************************
 define event handlers:
 if function returns false, then event is cancelled
*****************************************************/
_q.prototype.onUnload = function (){ return true; }
_q.prototype.onThrowError = function (sMsg){ return true; }
_q.prototype.onReset = function (){ return true; }

// qFormAPI setLibraryPath(sPath) method
_q.prototype.setLibraryPath = function (p){
	if( p.substring(p.length-1) != '/' ) p += '/';
	this.librarypath = p;
	// load dependent libraries
	if( !this.coreapi.language.included ) this.coreapi.language.included = this.languagePack("general");
	if( Function.prototype.apply == null ) this.include("compatibility");
	return true;
}

// qFormAPI include(sSource, sPath) method
_q.prototype.include = function (s, p){
	if( !s ) return false;
	if( !p ) var p = this.librarypath + "qforms/";
	if( !!this.coreapi[s] ) p += "api/";

	if( s.substring(s.length-3) != ".js" ) s += ".js";
	var sPkg = s.substring(0,s.length-3);

	// if the package is already loaded, then kill method
	if( !!this.packages[sPkg] || (!this.coreapi.validation.doInclude && sPkg == "validation") ) return false;

	var aJS = ["<sc"+"ript language=\"JavaScript1.2\" src=\"", "\"><\/sc"+"ript>"];

	// if the validation library should be loaded and it's not, load it now
	if( this.coreapi.validation.doInclude && !this.coreapi.validation.included ){
		document.write(aJS[0] + p + "lang/" + this.coreapi.language.type + "/msg.core.validation.js" + aJS[1]);
		document.write(aJS[0] + p + "api/core.validation.js" + aJS[1]);
		this.coreapi.validation.included = true;
	}

	// if loading all packages, loop through the modules and call the include method for each one
	if( sPkg == "*" ) for( var i=0; i < this.modules.length; i++ ) this.include(this.modules[i], p);
	// write the script tag to the browser
	else document.write(aJS[0] + p + s + aJS[1]);

	this.packages[sPkg] = true;
	return true;
}

// qFormAPI languagePack(sPack) method
_q.prototype.languagePack = function (s){
	return this.include("lang/" + this.coreapi.language.type + "/msg." + s);
}

// qFormAPI throwError(sCode, [sArgument1], [...sArgument9]) method
_q.prototype.throwError = function (_c){
	var e = this.getMessage.apply(this, arguments);
	var r = this.onThrowError(e);
	return (r==false) ? r : this.displayError(e, "throwError");
}

// qFormAPI displayError
_q.prototype.displayError = function (e, _y, _b){
	var t = _param(arguments[1], "").split(":"), b = _param(_b, false, "boolean"), r;
	if( !b ){
		alert(e);
		r = false;
	} else r = confirm(e);
	// if the display error is coming from the "is" validation method, then
	// place focus on the field
	if( t[0] == "is" ) setTimeout(this.objects[t[1]][t[2]].pointer + ".focus();", 1);
	return r;
}

// qFormAPI getMessage(sCode, [sArgument1], [...sArgument9]) method
_q.prototype.getMessage = function (_c){
	var a = [], c = _param(_c, "").split(":");
	// convert the extra arguments to an array
	if( (arguments.length == 2) && _t(arguments[1], "array") ) a = arguments[1];
	else if( arguments.length > 1 ) for( var i=1; i < arguments.length; i++ ) a[a.length] = arguments[i];
	return (_t(this.lang[c[0]], "undefined") || _t(this.lang[c[0]][c[1]], "undefined")) ? "An error has occurred. (Error code: " + c[1] + " [" + c[0] + "])" : this.lang[c[0]][c[1]].replaceArgs(a);
}

// qFormAPI unload() method
_q.prototype.unload = function (){
	if( !this.onUnload() ) return false;
	var isFramed = false, o = this.objects;
	// loop through all the forms and reset the status of the form to idle
	for( var k in o ){
		o[k].$status = "idle";
		if( !!o[k].$frame ) isFramed = true;
	}
	// some psuedo garbage collection to destroy some of the pointers if in a framed environment
	if( isFramed ){
		// kill the objects if using frames
		this.objects = {};
		// kill the containers if using frames
		this.containers = {};
	}
	return true;
}

// qFormAPI queueExec
_q.prototype.queueAdd = function (t, e, f){
	// make sure queue item exists, if it does add it
	if( !!this.queue[t] && !!this.queue[t][e] ){
		this.queue[t][e].push(f);
		return true;
	} else {
		return false;
	}
}

// qFormAPI queueExec
_q.prototype.queueExec = function (o, e){
	var t = String(o.constructor); t = t.substring(t.indexOf(" ")+1, t.indexOf("("));
	var q = qFormAPI.queue[t], r;
	if( !_t(q, "object") && !_t(q[e], "array") ) return false;
	// loop through the queue and execute each item
	for( var i=0; i < q[e].length; i++ ){
		// save the return value
		r = q[e][i].apply(o);
		// if a boolean has been returned, halt execution
		if( _t(r, "boolean") && !r ) break;
	}

	// return the boolean if it exists
	if( _t(r, "boolean") ) return r;
	// otherwise return false
	else return;
}

// qFormAPI addHandler(sEvent, sFunction) method
_q.prototype.addEventHandler = function (t, e, f){
	switch (t.toLowerCase()){
		case "field":
			t = "Field";
			break;
		case "qform": case "form":
			t = "qForm";
			break;
	}
	// this will an item to the event handler queue
	return this.queueAdd(t, e, f);
}

// qFormAPI reset(bHardReset) method
_q.prototype.reset = function (b){
	if( !this.onReset() ) return false;
	// loop through all the forms and reset the properties
	for( var k in this.objects ) this.objects[k].reset(b);
	return true;
}

// qFormAPI getFields() method
_q.prototype.getFields = function (){
	var o = this.objects, d = {};

	// loop through all the forms
	for( var k in o ){
		// check the form for errors
		var x = o[k].getFields();
		// add the value from this form to the structure
		for( var f in x ){
			if( !d[f] ) d[f] = x[f];
			else d[f] += "," + x[f];
		}
	}

	// return all the form data
	return d;
}

// qFormAPI setFields(oData, bResetDefault, bResetAll) method
_q.prototype.setFields = function (o, d, a){
	// loop through each form and populate the fields
	for( var k in this.objects ) this.objects[k].setFields.apply(this.objects[k], arguments);
}

// qFormAPI initLabels
_q.prototype.initLabels = function (){
	if( (!document.getElementsByTagName && !document.all) || this.$labelsInit ) return false;

	var l = (!!document.getElementsByTagName) ? document.getElementsByTagName("LABEL") : document.all.tags("LABEL");

	// set <label> tag id's
	for( var i=0; i < l.length; i++ ) if( !_t(l[i].id, "string") || l[i].id.length == 0 ) l[i].setAttribute("id", "lbl" + l[i].htmlFor);

	this.$labelsInit = true;
	return true;
}

// qFormAPI dump() method
_q.prototype.dump = function (){
	_dump(this.getFields());
}


/******************************************************************************
 qForm Object
******************************************************************************/
// define qForm(sName, sParentLayerPath, sFramePath) object
function qForm(n, p, f){
	if( !n ) return qFormAPI.throwError("general:100");
	// increase the instance counter
	qFormAPI.instances++;
	// make sure the unload event is called
	if( qFormAPI.instances ==  1 ) window.onunload = new Function(_fnToString(window.onunload, ";qFormAPI.unload();"));
	this.$name = n;
	this.$parent = (!!p) ? p : null;
	this.$frame = (!!f) ? f : null;
	this.$status = null;
	this.$showError = false;
	this.$queue = {
		"totalErrors": 0,
		"errors": {},
		"validation": []
	};
	this.$allowSubmitOnError = qFormAPI.allowSubmitOnError;
	this.$locked = false;
	this.$skipValidation = false;
	qFormAPI.objects[n] = this;
	// this is a string pointer to the qFormAPI object copy of this object
	this.$pointer = "qFormAPI.objects['" + n + "']";
	this.$init();
	qFormAPI.initLabels();
	return true;
}

/****************************************************
 define event handlers:
 if function returns false, then event is cancelled
*****************************************************/
qForm.prototype.onInit = function (){ return true; }
qForm.prototype.onSubmit = function (){ return true; }
qForm.prototype.onReset = function (){ return true; }
qForm.prototype.onAddField = function (sFieldName){ return true; }
qForm.prototype.onRemoveField = function (sFieldName){ return true; }

// qForm _init() method
qForm.prototype.$init = function (){
	// create a pointer to the form
	this.$form = "document." + this.$name;
	// if this is NS4 and the form is in a layer
	if( this.$parent && document.layers ) this.$form = this.$parent + "." + this.$form;

	// if the form is in a frame, then add path to the frame
	if( this.$frame ) this.$form = this.$frame + "." + this.$form;
	// create a pointer to the form object
	this.obj = eval(this.$form);

	// if no "name" attribute was specified, check for matching "id" attribute
	if( !this.obj && qFormAPI.w3c ){
		var _s = this.$form.replace(new RegExp("document\." + this.$name), "document.getElementById('" + this.$name + "')")
		this.obj = eval(_s);
		if( this.obj ){
			this.obj.name = this.$name;
			this.$form = _s;
		}
	}

	// if the object doesn't exist, thrown an error
	if( !this.obj ) return qFormAPI.throwError("general:101", this.$name);

	// set the onSubmit method equal to whatever the current onSubmit is
	// this function is then run whenever the submitCheck determines it's ok to submit the form
	this.onSubmit = new Function(_fnToString(this.obj.onsubmit, ""));

	// replace the form's onSubmit event and just run the submitCheck() method
	var x = this.$pointer + ".submitCheck();";
	if( this.$frame )	x = "top." + sOnSubmit;
	this.obj.onsubmit = new Function("return " + x);

	// loop through form elements
	this._fields = [];
	this.$pointers = {};
	for( var j=0; j < this.obj.elements.length; j++ ) this.addField(this.obj.elements[j].name);
	this.$status = "initialized";

	// reset the form
	if( qFormAPI.resetOnInit ) this.reset();

	// invoke the event handler
	this.onInit();

	// run registered oninit events
	qFormAPI.queueExec(this, "oninit");

	return true;
}

// qForm addField(sFieldName) method
qForm.prototype.addField = function (n){
	if( !_t(n, "string") ) return false;
	var r = this.onAddField(n);
	if( !r ) return r;
	var o = this.obj[n];
	if( _t(o, "undefined") ) return false;
	// if the field is an array
	if( _t(o.type, "undefined") ) o = o[0];
	if( (!!o.type) && (_t(this[n], "undefined")) && (n.length > 0) ){
		this[n] = new Field(this, n);
		this.$pointers[n.toLowerCase()] = this[n];
		this._fields[this._fields.length] = n;
	}
	return true;
}

// qForm removeField(sFieldName) method
qForm.prototype.removeField = function (n){
	// this function requires a JS1.2 browser

	// currently, events attached to a form field are not
	// deleted. this means you'll need to manually remove
	// the field from the DOM, or errors will occur
	var r = this.onRemoveField(n);
	if( !r ) return r;
	if( _t(this[n], "undefined") ) return false;

	delete this[n];
	delete this.$pointers[n.toLowerCase()];
	var f = this._fields;
	// find the field in the fields array and remove it
	for( var i=0; i < f.length; i++ ){
		if( f[i] == n ){
			f.splice(i,1);
			break;
		}
	}

	var q = this.$queue.validation;
	// loop through validation queue, and remove references of
	for( var j=0; j < q.length; j++ ){
		if( q[j][0] == field ){
			q.splice(j,1);
			j--;
		}
	}

	return true;
}

// qForm submitCheck() method
qForm.prototype.submitCheck = function (){
	// make sure the form is not submitted again
	if( this.$status == "submitting" || this.$status == "validating" ) return false;
	this.$status = "submitting";

	// validate the form if the validation lib is loaded
	var b = ( !qFormAPI.packages.validation ) ? true : this.validate();

	// if no errors occurred, run the onSubmit() method
	if( b ){
		// run the custom onSubmit method
		var x = this.onSubmit();
		// if a boolean value was passed back, then update the result value
		if( _t(x, "boolean") ) b = x;
	}

	// if the form shouldn't be submitted, then reset the form's status
	if( !b ){
		// if any validation errors occur or the form is not to be submitted because the
		// onSubmit() event return false, then set the reset the form's status
		this.$status = "idle";
	// run any processing that should be done before submitting the form
	} else {
		// make sure to select all "container" objects so the values are included when submitted
		_setContainerValues(this);
	}
	return b;
}

// qForm addEvent(sEvent, sCmd, bAppend) method
qForm.prototype.addEvent = function (e, c, a){
	if( arguments.length < 2 ) return qFormAPI.throwError("general:301.1");
	var b = _param(arguments[2], true, "boolean");
	_addEvent(this.obj, e, c, b);
	return true;
}

// qForm submit() method
qForm.prototype.submit = function (){
	var r = this.obj.submit();
	return (_t(r, "boolean")) ? r : true;
}

// qForm reset(bHardReset) method
qForm.prototype.reset = function (b){
	if( this.$status == null ) return false;
	var f = this._fields;
	// loop through form elements
	for( var j=0; j < f.length; j++ ){
		// reset the value for this field
		this[f[j]].setValue(((!!b) ? null : this[f[j]].defaultValue), true, false);
		this[f[j]].applyCSS(false);
		// enforce any depencies of the current field
		if( this[f[j]].$queue.dependencies.length > 0 ) this[f[j]].enforceDependency();
	}
	this.onReset();
	return true;
}

// qForm disabled(bStatus) method
qForm.prototype.disabled = function (b){
	var bExists = _t(this.obj.disabled, "boolean");
	if( arguments.length == 0 ) var b = (!this.obj.disabled);
	// if the "disabled" var doesn't exist, then use the build in "locked" feature
	if( !bExists ) this.$locked = b;
	// switch the status of the disabled property
	else this.obj.disabled = b;
	return true;
}

// qForm getFields() method
qForm.prototype.getFields = function (){
	if( this.$status == null ) return false;
	var d = {};
	// loop through form elements
	for( var j=0; j < this._fields.length; j++ ) d[this._fields[j]] = this[this._fields[j]].getValue();
	return d;
}

// qForm setFields(oData, bResetDefault, bResetAll) method
qForm.prototype.setFields = function (o, _d, _a){
	if( this.$status == null ) return false;
	// if you need to reset the default values of the fields
	var d = _param(_d, false, "boolean"), a = _param(_a, true, "boolean");

	// reset the form
	if( a ) this.reset();
	// loop through form elements
	for( var k in o ){
		var x = this.$pointers[k.toLowerCase()];
		if( x ){
			x.setValue(o[k], true, false);
			if(d) x.defaultValue = o[k];
		}
	}
	return true;
}

// qForm hasChanged() method
qForm.prototype.hasChanged = function (){
	if( this.$status == null ) return false;
	var f = this._fields;
	// loop through form elements and if a field has changed, return true
	for( var j=0; j < f.length; j++ ) if( this[f[j]].getValue() != this[f[j]].defaultValue ) return true;
	return false;
}

// qForm changedFields() method
qForm.prototype.changedFields = function (){
	if( this.$status == null ) return false;
	var d = {}, f = this._fields;

	// loop through form elements
	for( var j=0; j < f.length; j++ )
		// if the field has changed, grab the field and value and store in a structure
		if( this[f[j]].getValue() != this[f[j]].defaultValue ) d[f[j]] = this[f[j]].getValue();
	return d;
}

// qForm dump() method
qForm.prototype.dump = function (){
	_dump(this.getFields());
}

/******************************************************************************
 Field Object
******************************************************************************/
// define Field(qForm, sFieldname) object
function Field(q, f){
	this.$queue = {
		"dependencies": [],
		"validation": []
	};
	this.$maxLength = {};
	this.$origStyles = {"field":{}, "label":{}};
	this.$skipFocusCheck = false; // used to determine whether or not the allowFocus() field should run
	this.qForm = q;
	this.name = f;
	this.path = this.qForm.$form + "['" + f + "']";
	this.pointer = this.qForm.$pointer + "['" + f + "']";
	this.obj = q.obj[f];
	this.locked = false;
	this.description = f.toLowerCase();
	this.required = false;
	this.validate = false;
	this.container = false;
	this.type = (!this.obj.type && !!this.obj[0]) ? this.obj[0].type : this.obj.type;
	this.validatorAttached = false;

	var v = this.getValue();
	this.defaultValue = v;
	this.lastValue = v;

	if( !_t(this.obj.id, "string") || (_t(this.obj.id, "string") && this.obj.id.length == 0) ) this.obj.id = f;

	// initialize the field object
	this.init();

	return true;
}

/****************************************************
 define event handlers:
 if function returns false, then event is cancelled
*****************************************************/
Field.prototype.onInit = function (){ return true; }
Field.prototype.onFocus = function (){ return true; }
Field.prototype.onBlur = function (){ return true; }
Field.prototype.onDisabledFocus = function (){ return true; }
Field.prototype.onReset = function (){ return true; }
Field.prototype.onGetValue = function (sValue){ return true; }
Field.prototype.onSetValue = function (sValue){ return true; }
Field.prototype.onCSSChange = function (bOn){ return true; }

// Field init() method
Field.prototype.init = function (){
	var e;
	if( document.layers && this.isArray() ) e = "onclick";
	else e = "onfocus";

	// save copies of all the styles changing
	this.$origStyles.field = {};
	this.$origStyles.label = {};

	// add event handlers for the onfocus/onclick event
	//qFormAPI.addEventHandler("Field", e, new Function(this.pointer + ".allowFocus();"));

	// add the fireEvents handler, this will add the necessary qForms event handlers to the form
	this.addEvent(e, "return " + this.pointer + ".fireEventHandlers('onFocus');");
	this.addEvent("onblur", "return " + this.pointer + ".fireEventHandlers('onBlur');");

	// fire the onInit events
	this.fireEventHandlers("onInit");
}

// Field fireEvents(sEvent) method
Field.prototype.fireEventHandlers = function (sEvent){
	var sEventLC = sEvent.toLowerCase(), r;
	// if onfocus event, run the allowFocus() method
	if( sEventLC == "onfocus" ) r = this.allowFocus();
	else if( sEventLC == "onblur" && !!this.checkForErrors ) r = this.checkForErrors();

	// run the events in the queue
	if( r != false ) r = qFormAPI.queueExec(this, sEventLC);
	// if the queue didn't return false and there's a cooresponding event handler, execute the function
	if( (r != false) && _t(this[sEvent], "function") ) r = this[sEvent]();
	return r;
}

// get messages for this field; this allows you to overwrite the global messages
Field.prototype.getMessage = function (_c){
	var c = _param(_c, "").split(":"), key = this.pointer + "|";
	c[0] = key + c[0];
	// if the special key exists, then get that message
	if( !_t(qFormAPI.lang[c[0]], "undefined") && !_t(qFormAPI.lang[c[0]][c[1]], "undefined") ) arguments[0] = key + arguments[0];
	return qFormAPI.getMessage.apply(qFormAPI, arguments);
}

// set messages for this field; allows you to overwrite the global messages
Field.prototype.setMessage = function (_c, _m){
	var c = _param(_c, "").split(":"), key = this.pointer + "|";
	c[0] = key + c[0];
	// if the special key doesn't exist, create it now
	if( _t(qFormAPI.lang[c[0]], "undefined") ) qFormAPI.lang[c[0]] = {};
	qFormAPI.lang[c[0]][c[1]] = _m;
}

Field.prototype.applyCSS = function (_b){
	var x = this.isCSSEnabled(), b = _param(_b, true, "boolean");

	if( x ){
		var o = this.obj.style;

		if( qFormAPI.errorColor == null ){
			if( b ){
				// save copies of all the styles changing
				for( var k in qFormAPI.styles.field ){
					if( _t(this.$origStyles.field[k], "undefined") || (o[k] != qFormAPI.styles.field[k]) ) this.$origStyles.field[k] = o[k];
					o[k] = qFormAPI.styles.field[k];
					// copy the style value back to style to ensure they match (hex colors get changed to rgb() colors in Gecko)
					qFormAPI.styles.field[k] = o[k];
				}
			} else {
				// restore styles back to the defaults
				for( var k in this.$origStyles.field ) o[k] = this.$origStyles.field[k];
			}
		} else {
			if( b ){
				this.$origStyles = {"backgroundColor": o.backgroundColor};
				o.backgroundColor = qFormAPI.errorColor;
			} else o.backgroundColor = this.$origStyles.backgroundColor;
		}
	}

	this.applyLabelCSS(b);
	return x;
}

Field.prototype.isCSSEnabled = function (){ return (qFormAPI.useErrorColorCoding && !!this.obj.style) }

Field.prototype.applyLabelCSS = function (_b){
	var b = _param(_b, true, "boolean");
	var l = (!!document.getElementById) ? document.getElementById("lbl"+this.name) : document.all["lbl"+this.name];
	if( !l ) return false;
	if( b ){
		// save copies of all the styles changing
		for( var k in qFormAPI.styles.label ){
			if( _t(this.$origStyles.label[k], "undefined") || (l.style[k] != qFormAPI.styles.label[k]) ) this.$origStyles.label[k] = l.style[k];
			l.style[k] = qFormAPI.styles.label[k];
		}
	} else {
		// restore styles back to the defaults
		for( var k in this.$origStyles.label ) l.style[k] = this.$origStyles.label[k];
	}
	this.onCSSChange(b);
}


// Field isArray() method
Field.prototype.isArray = function (){
	return ("checkbox,radio".listItemExists(this.type) && !!this.obj[0])
}

// Field allowFocus() method
Field.prototype.allowFocus = function (){
	// if the throwError() field is setting the focus, skip this step
	if( this.$skipFocusCheck == true ) return;
	// remove css styles
	this.applyCSS(false);

	// store the current value in the lastValue property
	this.lastValue = this.getValue();
	// should the focus be allowed
	var b = this.checkIfLocked();

	// if the field is locked, and we have a select box, we need to reset the value of the field
	// and call the onblur method to remove focus
	if( (this.getType() == "select") && !b ) this.resetLast();

	// return the result of the checkIfLocked() method
	return b;
}

// Field addEvent(sEvent, sCmd, bAppend) method
Field.prototype.addEvent = function (e, c, a){
	if( arguments.length < 2 ) return qFormAPI.throwError("general:301.1");
	var b = _param(arguments[2], true, "boolean");

	// if the field is a multi-array element, then apply the event to all items in the array
	if( this.isArray() ){
		for( var i=0; i < this.obj.length; i++ ) _addEvent(this.obj[i], e, c, b);
	} else {
		_addEvent(this.obj, e, c, b);
	}
	return true;
}

// Field disabled(bStatus) method
Field.prototype.disabled = function (b){
	var oField = this.isArray() ? this.obj[0] : this.obj;
	var bExists = _t(oField.disabled, "boolean");
	if( arguments.length == 0 ) var b = (!oField.disabled);
	// if the "disabled" var doesn't exist, then use the build in "locked" feature
	if( !bExists ) this.locked = b;
	// switch the status of the disabled property
	else {
		if( this.isArray() && (this.getType() != "select") ) for( var i=0; this.obj.length; i++ ) this.obj[i].disabled = b;
		else this.obj.disabled = b;
	}
	return true;
}

// Field checkIfLocked(bShowMessage) method
Field.prototype.checkIfLocked = function (s){
	// if the value isn't equal to the key, then don't relocate the user
	if( this.isLocked() ){
		this.blur();
		qFormAPI.throwError("general:201");
 		this.onDisabledFocus();
 		return false;
	}
	return true;
}

// Field isLocked() method
Field.prototype.isLocked = function (){
	// if the entire form is locked, then this field is locked, otherwise use the field's
	// locked status
	return (this.qForm.$locked) ? true : this.locked;
}

// Field isDisabled() method
Field.prototype.isDisabled = function (){
	// if the disabled object exists, then get its status or the form's disabled status
	if( _t(this.obj.disabled, "boolean") ) return (this.qForm.obj.disabled) ? true : this.obj.disabled;
	// otherwise, return false (saying it's not disabled)
	else return false;
}

// Field focus() method
Field.prototype.focus = function (){ if( !!this.obj.focus ) this.obj.focus(); }
// Field blur() method
Field.prototype.blur = function (){ if( !!this.obj.blur ) this.obj.blur(); }
// Field select() method
Field.prototype.select = function (){ this.focus(); if( !!this.obj.select ) this.obj.select(); }
// Field reset() method
Field.prototype.reset = function (){ this.setValue(this.defaultValue, true, false); this.onReset(); }

// Field getType() method
Field.prototype.getType = function (){
	var t = this.type;
	switch( t ){
		case "select": case "select-one":
			t = "select";
			break;
		case "hidden": case "text": case "textarea": case "password":
			t = "text";
			break;
	}
	return t;
}

// Field getValue() method
Field.prototype.getValue = function (){
	var v = [], o = this.obj, t = this.getType();

	switch( t ){
		case "checkbox": case "radio":
			// if more then one checkbox
			if( !!o[0] ){
				// loop through all checkbox elements, and if a checkbox is checked, grab the value
				for( var i=0; i < o.length; i++ ) if( o[i].checked ) v[v.length] = o[i].value;
				// otherwise, store the value of the field (if checkmarked) into the list
			} else if( o.checked ){
				v[v.length] = o.value;
			}
		break;

		case "select":
			if( this.type == "select-one" && !this.container ){
				v[v.length] = (o.selectedIndex == -1) ? "" : o[o.selectedIndex].value;
			} else {
				// loop through all element in the array for this field
				for( var i=0; i < o.length; i++ ){
					// if the element is selected, get the selected values (unless it's a dummy container)
					if( (o[i].selected || this.container) && (!this.dummyContainer) ){
						// append the selected value, if the value property doesn't exist, use the text
						v[v.length] = o[i].value;
					}
				}
			}
		break;

		default:
			v[v.length] = o.value;
		break;
	}

	v = v.join(",");

	// pass the value to the onGetValue event
	this.onGetValue(v);

	return v;
}

// Field setValue(sValue, bReset, doEvents) method
Field.prototype.setValue = function (v, r, e){
	var bReset = _param(r, true, "boolean"), o = this.obj, doEvents = _param(e, true, "boolean"), t = this.getType(), x;
	this.lastValue = this.getValue();
	if( v == null ) v = "";

	switch( t ){
		case "checkbox": case "radio":
			// if more then one checkbox (Opera seems to report weird things w/checkbox arrays
			if( !!o[0] && !o.value ){
				// loop through all checkbox elements, and if a checkbox is checked, grab the value
				for( var i=0; i < o.length; i++ ){
					if( v.listItemExists(o[i].value) ) o[i].checked = true;
					else if( bReset ) o[i].checked = false;
				}
			// otherwise, store the value of the field (if checkmarked) into the list
			} else if( o.value == v ){
				o.checked = true;
			} else if( bReset ){
				o.checked = false;
			}
		break;

		case "select":
			var bSelectOne = (this.type == "select-one");
			var bKeepLooking = true; // if select-one type, then only select the first value found
			// if the select box is not a container
			if( !this.container ){
				// loop through all element in the array for this field
				for( var i=0; i < o.length; i++ ){
					x = o[i].value;
					bSelectItem = v.listItemExists(x);
					if( bSelectItem && bKeepLooking ){
						o[i].selected = true;
						if( bSelectOne && bKeepLooking ) bKeepLooking = false;
					} else if( bReset || !bKeepLooking ) o[i].selected = false;
				}
				// if a select-one box and nothing selected, then try to select the default value
				if( bSelectOne && bKeepLooking ){
					if( this.defaultValue == v ) if( this.obj.length > 0 ) this.obj[0].selected = true;
					else this.setValue(this.defaultValue);
				}
			// if the select box is a container, then search through the container's original contents
			} else {
				x = {};
				for( var i=0; i < this.boundContainers.length; i++ ){
					var c = qFormAPI.containers[this.qForm.$name + ":" + this.boundContainers[i]];
					// check to see if the container exists, if it does check for the value
					if( !!c ){
						// loop through all the container objects
						for( var k in c ){
							// if the key is in the container, then make sure to add the value (but don't
							// duplicate the value
							if( v.listItemExists(k) && !this.lastValue.listItemExists(k) ) x[k] = c[k];
						}
					}
				}
				// populate the container values
				this.populate(x, bReset)
			}
		break;

		default:
			o.value = (_t(v, "string")) ? v : "";
		break;
	}

	// run the trigger events
	if( doEvents ){
		this.triggerEvent("onblur");
		// run the onchange event if the value has changed
		if( this.lastValue != v ) this.triggerEvent("onchange");
	}
	// run the onSetValue method
	this.onSetValue(v);

	return true;
}

// Field triggerEvent(sEvent) method
Field.prototype.triggerEvent = function (e){
	var o = this.obj, oEvent = o[e];
	if( this.isArray() ){
		for( var i=0; i < o.length; i++ ){
			oEvent = o[i][event];
			if( _t(oEvent, "function") ) oEvent();
		}
	} else if( _t(oEvent, "function") ){
		oEvent();
	}
	return true;
}

/******************************************************************************
 Required Functions
******************************************************************************/
// dump a associative array to an alert box
function _dump(o){ var x = ""; for( var k in o ) x += k + " = " + o[k] + "\n"; return alert(x); }
// check to see if the "typeof" value of an object is equal to a string
function _t(o, v){
	var t = (typeof o).toLowerCase(), v = String(v).toLowerCase();
	if( t == "object" ){
		if( instanceOf(o, Array) ) t = "array";
		else if( instanceOf(o, Date) ) t = "date";
		else if( instanceOf(o, qForm) ) t = "qform";
		else if( instanceOf(o, Field) ) t = "field";
	}
	return (t == v);
}

function instanceOf(o, c) {
	while( o != null ){
		if( o.constructor == c) return true;
		o = o.__proto__;
	}
	return false;
}


// define the _param(value, default, type) function
function _param(v, d, t){
//	var v=arguments[0], d=arguments[1], t=arguments[2];
	// if no default value is present, use an empty string
	if( _t(d, "undefined") ) d = "";
	// if no type value is present, use "string"
	if( _t(t, "undefined") ) t = "string";
	// if datatype should be a number and it's a string, convert it to a number
	if( t == "number" && _t(v, "string") ) var v = parseFloat(arguments[0]);
	// get the value to return, if the v param is not equal to the type, use default value
	return (!_t(v, "undefined") && _t(v, t.toLowerCase())) ? v : d;
}

// define the addEvent(oElement, sEvent, sCmd, bAppend) function
function _addEvent(o, _e, c, _b){
	if( arguments.length < 3 ) return qFormAPI.throwError("general:301");
	var e = _e.toLowerCase(), b = _param(_b, true, "boolean"), x = (o[e]) ? o[e].toString() : "";
	// strip out the body of the function
	x = x.substring(x.indexOf("{")+1, x.lastIndexOf("}"));
	x = ((b) ? (x + c) : (c + x)) + "\n";
	o[e] = (!!window.Event) ? new Function("event", x) : new Function(x);
	return true;
}

// define the _fnToString(oFunction, sCmd, bAppend) function
function _fnToString(fn, c, _b){
	if( arguments.length < 1 ) return qFormAPI.throwError("general:300");
	var b = _param(_b, true, "boolean"), sFn = (!fn) ? "" : fn.toString();
	// strip out the body of the function
	sFn = sFn.substring(sFn.indexOf("{")+1, sFn.lastIndexOf("}"));
	/*
		safari has a bug w/the string "\n" being in a function when the function is
		converted into string, the escaped character doesn't exist and instead it's
		converted to a newline, breaking the string
	*/
	if( (/applewebkit/i).test(navigator.userAgent) ) sFn = sFn.replace(/(\/\/[^\n]*\n)/gi, "").replace(/\/\*[^(\*\/)]*\*\//gi, "").replace(/\n/gi, " ");
	if( c ) sFn = (b) ? (sFn + c + "\n") : (c + sFn + "\n");
	return sFn;
}

// defined the _setContainerValues(obj) function
function _setContainerValues(obj){
	// loop through form elements
	var o = obj._fields;
	for( var i=0; i < o.length; i++ )
		if( obj[o[i]].container && obj[o[i]].getType() == "select" )
			for( var x=0; x < obj[o[i]].obj.length; x++ )
				obj[o[i]].obj[x].selected = (!obj[o[i]].dummyContainer);
}

/******************************************************************************
 Add-ons to String object
******************************************************************************/
// add replaceArgs() string prototype
String.prototype.replaceArgs = function (_a){
	var a = [], s = this, x = "";
	// if a single argument was passed that was an array, use that to replace vars with
	if( arguments.length == 1 && _t(a, "array") ) a = _a;
	// otherwise, use the arguments as the array
	else for( var i=0; i < arguments.length; i++ ) a[a.length] = arguments[i];
	// do the string replacements
	for( var i=0; i < a.length; i++){
		x = a[i].toString();
		if( x.indexOf("[\"") == 0 ) x = x.substring(2, x.length-2); // fix bug in Mozilla v1.0
		s = s.replace(new RegExp("\\{"+i+"\\}", "gi"), (!qFormAPI.translation[x]) ? x : qFormAPI.translation[x]);
	}
	return s;
}
// remove all beginning whitespace
String.prototype.ltrim = function (){ return (this.length==0)?"":this.replace(new RegExp("^\\s+", "g"), ""); }
// remove all ending whitespace
String.prototype.rtrim = function (){ return (this.length==0)?"":this.replace(new RegExp("\\s+$", "g"), ""); }
// remove whitespace on both sides of string
String.prototype.trim = function (){ return this.ltrim().rtrim(); }
// convert a list to an array (strips whitespacing before and after delimiter)
String.prototype.toArray = function (_d){ var d = _param(_d, ","); return this.trim().split(new RegExp("\\s*" + d + "\\s*", "i")); }
// remove all spaces from a string
String.prototype.removeSpaces = function (){ return (this.length==0)?"":this.replace(new RegExp("\\s+", "g"), ""); }
// see if an item exists in a list
String.prototype.listItemExists = function (_v, _d){
	var d = _param(_d, ",", "string");
	var l = d + this + d, v = d + _v + d;
	return (l.indexOf(v) != -1);
}
// convert a string to an int
String.prototype.toInt = function (_b){
	var b = _param(_b, 10, "number");
	return parseInt(this, b);
}


/******************************************************************************
 Add-ons to Array object
******************************************************************************/
// see if an item exists in a array
Array.prototype.itemExists = function (v){
	return this.join(",").listItemExists(v);;
}

