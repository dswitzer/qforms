/******************************************************************************
 Validation Object
******************************************************************************/
// load the core validation error messages
if( !qFormAPI.lang["core.validation"] ) qFormAPI.languagePack("core.validation");

/****************************************************
 define event handlers:
 if function returns false, then event is cancelled
*****************************************************/
// onValidate() methods
_q.prototype.onValidate = qForm.prototype.onValidate = function(b){ return b };
// qFormAPI onError() method
_q.prototype.onError = qForm.prototype.onError = function(){ return true };
// Field onError() method
Field.prototype.onError = function(e, t, n){ return true };
// onCheckForErrors() methods
qForm.prototype.onCheckForErrors = Field.prototype.onCheckForErrors = function(b, e){ return true };


// _addValidator(sName, fFunction, bAlwayRun) function
function _addValidator(n, fn, _b){
	var b = _param(_b, false, "boolean");
	if( arguments.length < 2 ) return qFormAPI.throwError("core.validation:100");
	// strip "is" out of name if present
	if( n.substring(0,2).toLowerCase() == "is" ) n = n.substring(2);

	// if the validator has already been loaded, do not load it
	if( !!qFormAPI.validators[n] ) return qFormAPI.throwError("core.validation:101", n);

	// add the validator to the array of validators
	qFormAPI.validators[n] = true;

	// if not registering a simple expression evaluator, then update the status bar
	if( qFormAPI.showStatusMsgs && ((n.substring(0,12) != "_validateExp") && (n != "NotEmpty")) ){
		// update the status bar with the initialization request
		window.status = qFormAPI.getMessage("general:400", n);
		// clear the status bar
		setTimeout("window.status = ''", 100);
	}

	var sFn = fn.toString();
	var x = sFn.substring(sFn.indexOf("{")+1, sFn.lastIndexOf("}"));
	// correct RegExp problems in opera (it doesn't escape the dollar sign)
	if( "x".replace(new RegExp("x", "g"), "$\")") != "$\")" ) x = x.replace(new RegExp("(\\$)", "g"), "$$$1");

	var sIsFn = __vC.is.replace(new RegExp("\\s+var customCodeIsInsertedHere;", "i"), x);

	var sArgs = sFn.substring( sFn.indexOf("(")+1, sFn.indexOf(")"));
	if( sArgs.length > 0 ) sArgs += ", ";
	sArgs += "__e, __s";

	eval("Field.prototype.is" + n + " = function(" + sArgs + "){" + sIsFn + "}");
	eval("Field.prototype.validate" + n + " = function(){" + __vC.validate.replaceArgs(n, sArgs.split(",").length) + "}");

	return true;
}

var __vC = {
	"is":	_fnToString(
		function (){
		//	var __b = (this.qForm.$status != "validating");
			var __b = (__s == true) ? false : true;
			if( (__b && this.isLocked()) || this.qForm.$status == "error") return false;
			this.value = this.getValue();
			if( !__b && this.value.length == 0 && !this.required ) return false;
			this.error = "";

			// this is the place holder for the custom code
			var customCodeIsInsertedHere;

			// if alerting the user to the error
			if( this.error.length > 0 && !!__e) this.error = __e;

			if( __b && this.error.length > 0 ){
				if( this.qForm.$showError ){
					this.qForm.$status = "error";
					// if the user has specified an error message, then display the custom message
					this.throwError(this.error);
					qFormAPI.displayError(this.error, "is:" + this.qForm.$name + ":" + this.name);
					return false;
				}
				return false;
			} else if( __b ){
				return true;
			}
			return this.error;
		}
	),

	"validate": _fnToString(
		function (){
			var s = this.pointer + ".is{0}( ";
			var a = arguments, k=parseInt("{1}", 10);
			for( var i=0; i < a.length; i++ ){
				// use single quotes for safari--it doesn't handle escaped double quotes correctly
				if( _t(a[i], "string") ) s += "'" + a[i] + "',";
				else s += a[i] + ",";
			}
			for( var j=i; j < k-1; j++ ) s += "null ,";
		/*
			s = s.substring(0,s.length-1) + ")";
			alert(s);
		*/
			var fn = new Function("var b = (_t(arguments[0], 'boolean')) ? arguments[0] : true; return " + s + "b)");

			// safari doesn't seem to like declaring an array in the format:
			// array[array.length] = [var1, var2];
/*
			var k = this.qForm.$queue.validation.length;
			this.qForm.$queue.validation[k] = [];
			this.qForm.$queue.validation[k][0] = this.name;
			this.qForm.$queue.validation[k][1] = fn;
*/
			this.qForm.$queue.validation[this.qForm.$queue.validation.length] = new Array(this.name, fn);
/*
			alert(this.qForm.$queue.validation[k][0]);
			this.qForm.$queue.validation[this.qForm.$queue.validation.length] = [this.name, fn];
			alert(this.qForm.$queue.validation[this.qForm.$queue.validation.length-1][0]);
*/

			this.$queue.validation[this.$queue.validation.length] = fn;
			if( !this.validatorAttached ){
				this.validatorAttached = true;
			}
			return true;
		}
	)
};



// qForm forceValidation(sFields, bValidate) method
qForm.prototype.forceValidation = function (f, v){
	var a=f.toArray(), b=_param(v, true, "boolean");

	for( var i=0; i < a.length; i++ ){
		if( !this[a[i]] ) return qFormAPI.throwError("general:200", a[i]);
		this[a[i]].validate = b;
	}
	return true;
}

// qForm required(sFields, bRequired) method
qForm.prototype.required = function (f, r){
	var a=f.toArray(), b=_param(r, true, "boolean");

	for( var i=0; i < a.length; i++ ){
		if( !this[a[i]] ) return qFormAPI.throwError("general:200", a[i]);
		this[a[i]].required = b;
	}
	return true;
}

// qForm optional(sFields) method
qForm.prototype.optional = function (f){
	// turn the fields off
	this.required(f, false);
	return true;
}

// Field validateExp(sExpression, sErrorMsg, sCmd) method
Field.prototype.validateExp = function (_x, _e, _c){
	var x = _param(_x, "false"), e = ((_t(_e, "string")) ? "\"" + _e + "\"": "qFormAPI.getMessage('core.validation:201', this.description)"), c = _param(_c);

	var sFn = "if( " + x + " ) this.error = " + e + ";", sName = "_validateExp" + qFormAPI.customValidators;
	if( c.length > 0 ) sFn += c;
	_addValidator(sName, new Function(sFn));
	eval(this.pointer + ".validate" + sName + "();");
	qFormAPI.customValidators++;
}

// qFormsAPI getErrors(sFormName); method
_q.prototype.getErrors = function (n, _r){
	var x, o = this.objects, a = [], r = (_t(_r, "boolean")) ? _r : false;

	// if looping through all form objects
	if( !this.validateAll && _t(n, "string") ){
		// check the form for errors
		if( r ) o[n].checkForErrors();
		for( var k in o[n].$queue.errors ) a[a.length] = new Array(n, k, o[n].$queue.errors[k][o[n].$queue.errors[k].length-1]);
	// if looping through a specific form object
	} else {
		// loop through all the forms
		for( var f in o ){
			// check the form for errors
			if( r ) o[f].checkForErrors();
			// add the errors from this form to the error queue
			for( var k in o[f].$queue.errors ) a[a.length] = new Array(f, k, o[f].$queue.errors[k][o[f].$queue.errors[k].length-1]);
		}
	}

	return a;
}
// qFormsAPI getErrors(qForm); method
qForm.prototype.getErrors = function (_r){ return qFormAPI.getErrors(this.$name, _r); }

// qFormsAPI getErrorMsg(aErrors); method
qForm.prototype.getErrorMsg = _q.prototype.getErrorMsg = function (a){
	var b = (this.constructor == _q) ? this.allowSubmitOnError : this.$allowSubmitOnError;
	var x = [];
	for( var i=0; i < a.length; i++ ) x[x.length] = a[i][2];
	return qFormAPI.getMessage("core.validation:150", "\n - " + x.join("\n - ")) + ((b) ? qFormAPI.getMessage("core.validation:151") : "");
}

// qForm validate() method
qForm.prototype.validate = function (){
	return (this.$skipValidation) ? true : qFormAPI.validate(this.$name, true);
}

// qFormsAPI validate(sFormName) method
_q.prototype.validate = function (n, _b){
	var b = _param(_b, false, "boolean");
	var a = (b) ? this.getErrors(n, true) : this.getErrors(null, true);
	var o = (b) ? this.objects[n] : this;

	// if there are no errors then return true
	if( a.length == 0 ){
		var r = o.onValidate(true);
		if( _t(r, "undefined") ) r = true;
		return r;
	}

	// run the custom onError event, if it returns false, cancel request
	var r = o.onError();
	if( r == false ) return r;

	r = this.displayError(o.getErrorMsg(a), "validate" + ((b)?":"+n:""), o[((b)?"_":"")+"allowSubmitOnError"]);
	if( _t(r, "undefined") ) r = false;

	// run the custom validation routine and display the errors
	r = o.onValidate(r);

	// if no value was returned, then prevent submitting
	if( _t(r, "undefined") ) r = false;

	return r;
}

Field.prototype.isRequired = function (){
	return ( this.required ) ? this.throwError(this.isNotEmpty(this.getMessage("core.validation:200", this.description), true)) : false;
}

Field.prototype.setRequiredMessage = function (m){
	this.setMessage("core.validation:200", m);
}

// qForm checkForErrors() method
qForm.prototype.checkForErrors = function (){
	var s = this.$status, q = this.$queue; // copy the current form's status
	this.$status = "validating"; // set form's status to validating
	q.errors = {}; // clear the current error queue
	q.totalErrors = 0;

	var f = this._fields;
	// got through the fields, and check to see if they're required or not
	for( var j=0; j < f.length; j++ )	if( !this[f[j]].isRequired() ) this[f[j]].applyCSS(false);

	// loop through the validation queue and validation each item, if the item has already been validated, don't validate again
	for( var i=0; i < this.$queue.validation.length; i++ ) if( !q.errors[q.validation[i][0]] ) this[q.validation[i][0]].throwError(q.validation[i][1]());

	// set form's status back to it's last status
	this.$status = s;

	var r = (q.totalErrors > 0);

	return this.onCheckForErrors(r, ((r)?q.errors:[]));
}

// define Field checkForErrors(); prototype
Field.prototype.checkForErrors = function (){
	if( (qFormAPI.$skipFocusCheck == true) || !this.validate || (!this.required && this.getValue().length == 0) ) return this.onCheckForErrors(false, null);
	var r = false, q = this.qForm, n = "," + this.name + ",";

	// remove field from list
	if( q.$queue.errors[this.name] ) q.$queue.errors[this.name] = [];

	// change the status of the form
	q.$showError = true;

	// check to see if field required or not
	r = ((this.getValue().length == 0) && this.isRequired());
	// if required, stop processing
	if( r ){
		// the field should recieve focus
		this.setFocus();
		return false;
	}

	// loop through the validation queue and validation each item, if the item has already been validated, don't validate again
	for( var i=0; i < this.$queue.validation.length; i++ ) if( !this.$queue.validation[i](false) ){ r=true; break; };

	// reset the status to idle
	q.$status = "idle";
	q.$showError = false;
	// if errors, the field should recieve focus
	if( r ) this.setFocus();
	// clear formatting
	else this.applyCSS(false);
	return this.onCheckForErrors(r, ((r)?q.$queue.errors[this.name]:[]));
}

// Field setFocus() method
Field.prototype.setFocus = function (){
	var me = this;
	this.$skipFocusCheck = true;
	qFormAPI.$skipFocusCheck = true;
	// make sure to skip the focus check
	setTimeout(
		function (){
			// set the focus
			me.focus();
			// reset skip focus check
			me.$skipFocusCheck = false;
			qFormAPI.$skipFocusCheck = false;
		}
		, 13
	);
}

// Field throwError(sErrorMsg, bSendFocus) method
Field.prototype.throwError = function (e, _b){
	var q = this.qForm.$queue, b = _param(_b, false, "boolean");
	q.totalErrors++;
	// if the error msg is a valid string and this field hasn't errored already, then queue msg
	if( (_t(e, "string") && (e.length > 0)) ){
		if( !q.errors[this.name] ) q.errors[this.name] = [];
		q.errors[this.name][q.errors[this.name].length] = e;
		// check to see if the field should recieve focus
		if( b ) this.setFocus();
		// apply the CSS styles
		this.applyCSS(true);
		// invoke the onCheckForErrors event handler
		var r = this.onCheckForErrors(true, q.errors[this.name]);
		return r;
	}
	return false;
}

Field.prototype.setError = function (c){
	this.error = this.getError.apply(this, arguments);
	return this.error;
}

Field.prototype.getError = function (c){
	arguments[0] = "validation:" + arguments[0];
	return qFormAPI.getMessage.apply(qFormAPI, arguments);
/*
	var a = [], l = qFormAPI.lang.validation;
	// convert the extra arguments to an array
	if( arguments.length > 1 ) for( var i=1; i < arguments.length; i++ ) a[a.length] = arguments[i];
	return (_t(l, "undefined") || _t(l[c], "undefined")) ? "Error code: " + c : l[c].replaceArgs(a);
*/
}

// define isNotEmpty(); validation method
_addValidator(
	"isNotEmpty",
	function (){
		// check for blank field
		if( this.value.ltrim().length == 0 ) this.error = qFormAPI.getMessage("core.validation:300", this.description);
	}
);

