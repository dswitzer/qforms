/**
 * This library serves as an extension of the qForms api by
 * providing more robust screen control functionality
 *
 * This class requires hashtable.js
 *
 * @author Alex Pedenko
 * @history 02.09.04 created
 *
 * @note this library attempts to resolve the issue of instruction
 * ordering in the defintion of initial states. the basic approach
 * is that all unambiguous setters (setDisabled, setRequired, etc.)
 * ensure that when initializing, they are the first to set the given 
 * value. if not, the issue is logged and the user informed of the 
 * conflict. this is, of course, a developer tool that attempts to
 * ensure that the state of any field is only initialized once
 * 
 * @note unfortunately since the group-box class defines a new concept
 * for form elements, there are certain places where it is impossible 
 * (or more precisely impractical) to try and treat it like a standard 
 * control.
 * 
 */

/************************************************************************
 *			constants/global settings			*
 ************************************************************************/

// flags to pass in.
// these should be constants, but ie throws a hissie fit over those so, vars it is...
var DISABLE = 0x1;
var REQUIRE = 0x2;
var CASCADE = 0x4;
var CACHE_DISABLE = 0x8;
var CACHE_REQUIRE = 0x10;
var HIDE_REQUIRE = 0x20;
var HIDE_VALUE = 0x30;
var RESTORE_ON_TRUE = 0x40;
var DRAW_FLAG = 0x50;

var qFormName = "";
var nFormName = "";
var dependencies = new Hashtable();
var _debug = null;
var initializing = true;
var cm = new ConflictManager();
var ignoreCaching = false;

var flag = "<font color=\"red\">*</font>";
/************************************************************************
 *				helper functions			*
 ************************************************************************/

function debug(message) {
	_debug.document.writeln(message + "<br/>");
}

// initializes the library. 
// qName - the name of the qForms object on the page
// fName - the name of the form object
function init(qName, fName, debugWindow) {
	qFormName = qName;
	nFormName = fName;
	_debug = debugWindow;
}

// notifies the library that initialization is complete 
// fireDeps - whether all dependencies should be enforced
// 	      now or when triggered
function finishInit(fireDeps) {
	var conflicts = cm.checkForConflicts();
	if (conflicts != "") {
		alert("The following conflicts have been detected in the property definitions\r\n" + conflicts);
		return;
	}
	ignoreCaching = true;
	if (fireDeps)
		fireAllDependents();
	initializing = false;
	ignoreCaching = false;
}
 
// adds the required flag to a required field
// fieldName - the field name
function addFlag(fieldName) {
	if (!document.all)
		return;
	var elem = document.all(fieldName + "Flag");
	elem.innerHTML = flag;
}

// removes the required flag
// fieldName - the field Name
function removeFlag(fieldName) {
	if (!document.all)
		return;
	var elem = document.all(fieldName + "Flag");
	elem.innerHTML = '';
}

// adds or removes the flag based on the state of the required flag
// fieldName - the field name
function updateFlag(fieldName) {
	//temporarily disabled
		return;
	if (eval(qualify(fieldName) + ".required"))
		addFlag(fieldName);
	else
		removeFlag(fieldName);
}
 
// mangles the given name into a unique one
// name - the name to mangle
function mangle(name) {
	return 'fnc' + name.substring(0, 4) + Math.round(Math.random() * 10000);
}
 
// translates the field or function name into a valid field name
// field - the field name to mangle
function mangleForStorage(field) {
	var re = /^([^)(]*)/;
	re.exec(field);
	return RegExp.$1 + 'Storage';
}

// executes the depedant function
// trigger - the field to trigger for
function fireDependent(trigger) {
	var oTrigger = dependencies.get(trigger);
	if (oTrigger == null)
		return;
	for (var i=0; i<oTrigger.length; i++)
		oTrigger[i]();
}
 
// registers the trigger as having the specified handler
// trigger - the trigger field
// handler - the method to invoke
function registerDependency(trigger, handler) {
	var existingHandler = dependencies.get(trigger);
	if (existingHandler == null) {
		var handlerArray = new Array();
		dependencies.put(trigger, handlerArray);
		registerDependency(trigger, handler);
	} else {
		existingHandler[existingHandler.length] = handler;
	}
}

// fires all the currently recorded dependencies
function fireAllDependents() {
	var dependents = dependencies.keys();
	for (var i=0; i<dependents.length; i++)
		fireDependent(dependents[i]);
}
 
// backs up the current value of the given field.
// all previously backed up values are preserved
// target - the name of the target field (fully qualified)
// field - the field or function name
// accessor - the function to call or field to evaluate to retrieve the current value
//	      if null, the value given for field is used
function storeField(target, field, accessor) {
	if (ignoreCaching == true)
		return;
	if (accessor == null)
		accessor = field;
	var storageName = mangleForStorage(field);
	var storage = eval(target + "." + storageName);
	var store = eval(target + "." + accessor);
	if (storage == null) {
		storage = [store];
		eval(target + "." + storageName + " = storage");
	} else 
		storage.push(store);
}

// restores the most recently stored value
// a consecutive call to restoreField will
// retrieve the previously stored value until
// empty, when the method will return null
// target - the name of the target field (fully qualified)
// field - the field or function name
function restoreField(target, field) {
	var storageName = mangleForStorage(field);
	var storage = eval(target + "." + storageName);
	var ret = null;
	if (storage == null || storage.length == 0) {
		ret = null;
	} else 
		ret = storage.pop();
	return ret;
}

// views the last stored value for the given field without removing it.
// consecutive calls to viewLastStored will return the same value
// target - the owner of the field
// field - the field to check
function viewLastStored(target, field) {
	var storageName = mangleForStorage(field);
	var storage = eval(target + "." + storageName);
	var ret = null;
	if (storage == null || storage.length == 0)
		ret = null;
	else 
		ret = storage[storage.length-1];
	return ret;
}
 
// determines if there's a qForm object wrapped around the given field
// field - the field to test
function isNative(field) {
	return (eval(qFormName + "." + field) == null);
}

// returns the fully qualified name of the field.
// the name is returned as a qForms object name if one exists,
// or native form object otherwise
// field - the field to qualify
function qualify(field) {
	return isNative(field)?"document." + nFormName + "." + field:qFormName + "." + field;
}

// returns the fully qualified name of the field.
// the name is returned as a qForms object name if one exists,
// or native form object otherwise
// field - the field to qualify
// qFormField - whether the field is a qForm field 
function qualifyAs(field, qFormField) {
	return qFormField?qFormName + "." + field:"document." + nFormName + "." + field;
}
 
// checks that the parent of this field is enabled
// field - the field to check
function checkParent(field) {
	var obj = qualify(field);
	if (obj.parent == undefined)
		return true;
	return (!obj.parent.isDisabled());
}
 
// trigger - the field name of the trigger field (onchange target)
// fields - the dependent fields
// condition - the condition which will trigger the dependency
// eventName - the name of the event that will trigger evaluation
// flags - control flags
function registerDependentFields(trigger, fields, condition, eventName, flags) {
	var _native = false;
	var body = "var expr = " + condition + ";";
	var cascade = (CASCADE & flags) != 0;
	var disable = (DISABLE & flags) != 0;
	var cacheDisable = (CACHE_DISABLE & flags) != 0;
	var require = (REQUIRE & flags) != 0;
	var cacheRequire = (CACHE_REQUIRE & flags) != 0;
	var restoreOnTrue = (RESTORE_ON_TRUE & flags) != 0;
	var current = "";
	var restoreCond = restoreOnTrue?"expr":"!expr";
	
	for (var i=0; i<fields.length; i++) {
		_native = isNative(fields[i]);
		current = qualify(fields[i]);
		body += "if (checkParent('" + fields[i] + "')) {";
		if (disable) {
			if (cacheDisable) {
				body += "if(" + restoreCond + ")";
				body += "restoreDisabled('" + fields[i] + "', " + flags + ");";
				body += " else ";
				body += "disableField('" + fields[i] + "', expr, " + flags + ");";
			} else
				body += "disableField('" + fields[i] + "', expr, " + flags + ");";
		}
		if (require) {
			if (cacheRequire) {
				body += "if(" + restoreCond + ")";
				body += "restoreRequire('" + fields[i] + "');";
				body += " else ";
				body += "requireField('" + fields[i] + "', expr, " + flags + ");";
			} else
				body += "requireField('" + fields[i] + "', expr, " + flags + ");";
		}
		if (cascade)
			body += "fireDependent('" + fields[i] + "');";
		body += "}";
	}
	
	var handler = new Function(body);
	addEvent(qualifyAs(trigger, false), eventName, handler);
	registerDependency(trigger, handler);
}

// adds an event handler. event handlers will be called in the order 
// they are added
// field - the fully-qualified field name
// event - the name of the event (without parens)
// handler - the method to call
function addEvent(field, eventName, newHandler) {
	if (eventName == null)
		return;
	var count = eval(field + ".length");
	if ((count != undefined) && (count != null)) {
		for (var i=0; i<count; i++)
			addEvent(field + "[" + i + "]", eventName, newHandler);
		return;
	}
	var handler = eval(field + "." + eventName);

	var storageName = mangleForStorage(eventName);
	var storage = eval(field + "." + storageName);
	if (storage == null) {
		if ((handler == null) || (handler == undefined))
			eval(field + "." + storageName + " = [newHandler];");
		else
			eval(field + "." + storageName + " = [" + field + "." + eventName + ", newHandler];");
		var handlerBody = "for (var i=0; i<" + field + "." + storageName + ".length; i++){";
		handlerBody += field + "." + storageName + "[i]();}";
		handlerBody = "debug('-------------------------------');" + handlerBody + "debug('-------------------------------');";
		eval(field + "." + eventName + " = new Function(handlerBody);");
	} else
		storage[storage.length] = newHandler;
}

// adds the given event handler to all the given fields
// fields - an array of fully qualified objects
// eventName - the name of the event to attach to 
// handler - the event handler
function addEventToAll(fields, eventName, handler) {
	for (var i=0; i<fields.length; i++)
		addEvent(qualifyAs(fields[i], false), eventName, handler);
}

// establishes a dependency
// trigger - the trigger field
// target - the dependent field
// eventName - the event to attach to
// condition - the condition to evaluate
// flags - the action to take
function establishDependency(trigger, target, eventName, condition, flags) {
	registerDependentFields(trigger, [target], condition, eventName, flags);
}

// caches the current value of the given field
// field - the field to cache
function storeRequire(field) {
	storeField(qualify(field), "required", null);
}

// restores the cached value of the given field
// field - the field
function restoreRequire(field) {
	if (eval(qualify(field) + ".type == 'groupbox'"))
		eval(qualify(field) + ".restoreRequire();");
	else
		eval(qualify(field) + ".required = " + restoreField(qualify(field), "required"));
	updateFlag(field);
}

// sets the required flag to the given value
// field - the field to require
// value - the value to set the flag to
// flags - control flags
function requireField(field, value, flags) {
	if (value == null)
		value = false;
	if (eval(qualify(field) + ".required == " + value))
		return;
	var current = viewLastStored(qualify(field), "required");
	var cache = (CACHE_REQUIRE & flags) != 0;
	if ((current == null) || (!initializing)) {
		if (cache) {
			if (!initializing)
				storeField(qualify(field), "required", null);
			eval(qualify(field) + ".required = value");
			if (initializing)
				storeField(qualify(field), "required", null);
		} else
			eval(qualify(field) + ".required = value");
		updateFlag(field);
		updateRequired(field);
	} else if (initializing) {
		cm.registerConflict(field, "required");
	}
}

// updates the internal state of the field so that it reflects the newly assigned
// required value. currently this method does nothing if the field is not
// a group box
// field - the field name
function updateRequired(field) {
	var obj = eval(qualify(field));
	if (obj.type != 'groupbox')
		return;
	obj.setRequired(obj.required);
}

// caches the current value of disabled for the given field
// field - the field to cache
function storeDisabled(field) {
	var _native = isNative(field);
	if (!_native)
		storeField(qualify(field), "disabled", "isDisabled()");
	else
		storeField(qualify(field), "disabled", null);
}

var rCacheScript = " if (!_native)";
rCacheScript += " eval(qualify(field) + \".disabled(restoreField('\" + qualify(field) + \"', 'disabled'));\");";
rCacheScript += " else ";
rCacheScript += " eval(qualify(field) + \".disabled = restoreField('\" + qualify(field) + \"', 'disabled');\");";

var rNoCacheScript = "alert(\"Warning - restoreDisable called without caching enabled.\")";

// restores the cached value of disabled for the given field
// field - the field to cache
// flags - control flags
function restoreDisabled(field, flags) {
	debug('restore disable ' + field);
	if (eval(qualify(field) + ".type == 'groupbox'"))
		eval(qualify(field) + ".restoreDisabled(flags);");
	else {
		var value = viewLastStored(qualify(field), "disabled");
		updateDisable(field, value, flags, rCacheScript, rNoCacheScript);
	}
}

var cacheScript = "if (!initializing)";
cacheScript += " storeDisabled(field);";
cacheScript += " if (!_native)";
cacheScript += " eval(qualify(field) + \".disabled(value)\");";
cacheScript += " else ";
cacheScript += " eval(qualify(field) + \".disabled = value\");";
cacheScript += " if (initializing) ";
cacheScript += " storeDisabled(field);";

var noCacheScript = "if (!_native)";
noCacheScript += " eval(qualify(field) + \".disabled(value)\");";
noCacheScript += " else ";
noCacheScript += " eval(qualify(field) + \".disabled = value\");";


// sets the disabled flag to the given value
// field - the field to require
// value - the value to set the flag to
// flags - control flags
function disableField(field, value, flags) {
	debug('disable ' + field);
	var current = viewLastStored(qualify(field), "disabled");
	if ((current == null) || (!initializing))
		updateDisable(field, value, flags, cacheScript, noCacheScript);
	else if (initializing)
		cm.registerConflict(field, "disabled");
}

// caches the value of the given field and sets it to null
// field - the unqualified name of the field to deal with
function hideValue(field) {
	var _native = isNative(field);
	var currentField = qualify(field);
	if (eval(currentField + ".type != 'button'") && eval(currentField + ".type.indexOf('select') == -1")) {
		if (_native) {
			storeField(currentField, "value", null);
			eval(currentField + ".value = null;");
		} else {
			storeField(currentField, "value", "getValue()");
			eval(currentField + ".setValue(null);");
		}
	} else if (eval(currentField + ".type.indexOf('select') != -1")) {
		currentField = qualifyAs(field, false);
		storeField(currentField, "selectedIndex", null);
		eval(currentField + ".selectedIndex = -1;");
	}
		
}

// restores the cached value of the field
// field - the unqualified field name of the field to deal with
function restoreValue(field) {
	var _native = isNative(field);
	var currentField = qualify(field);
	if (eval(currentField + ".type != 'button'") && eval(currentField + ".type.indexOf('select') == -1")) {
		if (_native)
			eval(currentField + '.value = restoreField("' + currentField + '", "value");');
		else
			eval(currentField + '.setValue(restoreField("' + currentField + '", "value"));');
	} else if (eval(currentField + ".type.indexOf('select') != -1")) {
		currentField = qualifyAs(field, false);
		eval(currentField + '.selectedIndex = restoreField("' + currentField + '", "selectedIndex");');
	}
}

// update the disable property with the given value using the given scripts.
// this method will automatically perform a dup check on the value and abort
// if detected.
// the following variables will be available ot the scripts passed in
//	cacheDisable - is the CACHE_DISABLE flag set
//	hideRequire - is the HIDE_REQUIRE flag set
//	currentField - the fully qualified name of the current field
//	_native - whether field points to a native field
// field - the field who's disbaled property will be altered
// value - the new value
// flags - the control flags
// script - the script to execute to update the property
// noCacheScript - the script to execute if caching is not used
function updateDisable(field, value, flags, script, noCacheScript) {
	var cacheDisable = (CACHE_DISABLE & flags) != 0;
	var hideRequire = (HIDE_REQUIRE & flags) != 0;
	var _hideValue = (HIDE_VALUE & flags) != 0;
	var currentField = qualify(field);
	var _native = isNative(field);
	var currentValue = _native?eval(currentField + ".disabled"):eval(currentField + ".isDisabled()");
	if (value == null)
		value = false;
	if (currentValue == value)
		return;
	debug('updating ' + field);
	if (cacheDisable) {
		if (value) {
			if (hideRequire)
				requireField(field, false, flags);
			eval(script);
			if (_hideValue)
				hideValue(field);
		} else {
			if (hideRequire)
				restoreRequire(field);
			eval(script);
			if (_hideValue)
				restoreValue(field);
		}
	} else {
		eval(noCacheScript);
	}
}


/************************************************************************
 *			group box class					*
 ************************************************************************/

// varructor
// name - the group box name
// fields - the fields on the group box
function GroupBox(name, fields) {
	this.name = name;
	this.fields = fields;
	
	this.tagFields();
	
	eval(qualifyAs(name, false) + " = this;");
	eval("document." + nFormName + "[name] = this;");
	eval("document." + nFormName + "." + name + " = this;");
	eval(qFormName + "." + name + " = this;");
	addEventToAll(this.fields, "onClick", this.click);
	addEventToAll(this.fields, "onChange", this.changed);
}
GroupBox.prototype.type = "groupbox";
GroupBox.prototype.required = false;
GroupBox.prototype._disabled = false;
GroupBox.prototype.setValue = new Function("");
GroupBox.prototype.getValue = new Function("");

// establishes the parent link on all subordinate fields
function _gb_tagFields() {
	for (var i=0; i<this.fields.length; i++)
		this.fields[i].parent = this;
}
GroupBox.prototype.tagFields = _gb_tagFields;

// triggers the onclick handler for the group box
function _gb_click() {
	//if (this.onclick instanceof Function)
		//this.onclick();
}
GroupBox.prototype.click = _gb_click; 

// triggers the onchange handler for the group box
function _gb_changed() {
	if (this.onchange instanceof Function)
		this.onchange();
}
GroupBox.prototype.onchange = _gb_changed;
// establishes a dependency
// trigger - the trigger field
// eventName - the event to attach to
// condition - the condition to check
// flags - what to impose when fired
function _gb_establishDependency(trigger, eventName, condition, flags) {
	registerDependentFields(trigger, [this.name], condition, eventName, flags);
}
GroupBox.prototype.establishDependency = _gb_establishDependency;

// sets the disabled flag on all the fields in this group
// value - the new value
// cache - whether the current value should be cached
function _gb_setDisabled(value, cache) {
	debug(this.name + " disable: " + value);
	for (var i=0; i<this.fields.length; i++) {
		disableField(this.fields[i], value, cache);
	}
	
}
GroupBox.prototype.disabled = _gb_setDisabled;
GroupBox.prototype.isDisabled = new Function("debug('check');return this._disabled");

// restores the cached disabled values for the internal fields
// flags - control flags
function _gb_restoreDisabled(flags) {
	for (var i=0; i<this.fields.length; i++)
		restoreDisabled(this.fields[i], flags);
	this._disabled = restoreField(qualify(this.name), "disabled");
}
GroupBox.prototype.restoreDisabled = _gb_restoreDisabled;

// restores the cached required values for the internal fields
// flags - control flags
function _gb_restoreRequire() {
	for (var i=0; i<this.fields.length; i++)
		restoreRequire(this.fields[i]);
	this.required = restoreField(qualify(this.name), "required");
}
GroupBox.prototype.restoreRequire = _gb_restoreRequire;

// sets the required flag on all the fields in this group
// value - the new value
// cache - whether the current value should be cached
function _gb_setRequired(value, cache) {
	debug(this.name + " require: " + value);
	for (var i=0; i<this.fields.length; i++) {
		requireField(fields[i], value, cache);
	}
}
GroupBox.prototype.setRequired = _gb_setRequired;

/************************************************************************
 *			conflict/conflict manager class			*
 ************************************************************************/

function Conflict(field, property) {
	this.field = field;
	this.property = property;
}

// displays the contents of the conflict
function _c_display() {
	return this.field + " has a conflict in the definition of " + this.property;
}
Conflict.prototype.display = _c_display;

function ConflictManager() {
	this.conflicts = new Array();	
}

// registers a conflict
// field - the field that has conflicting definitions
// property - the conflicting property
function _cm_registerConflict(field, property) {
	this.conflicts.push(new Conflict(field, property));
}
ConflictManager.prototype.registerConflict = _cm_registerConflict;

// checks for any conflicts. returns an empty string
// if none found or a listing of the conflicts
function _cm_checkForConflicts() {
	if (this.conflicts.length == 0)
		return "";
	else {
		var ret = "";
		for (var i=0; i<this.conflicts.length; i++)
			ret += this.conflicts[i].display() + "\r\n";
		return ret;
	}
}
ConflictManager.prototype.checkForConflicts = _cm_checkForConflicts;