qFormAPI = { lang: {}, translation: {} };

// check to see if the "typeof" value of an object is equal to a string
function _t(o, v){ return (typeof o == v); }

// add replaceArgs() string prototype
String.prototype.replaceArgs = function (_a){
	var a = [], s = this;
	// if a single argument was passed that was an array, use that to replace vars with
	if( arguments.length == 1 && _t(a, "object") ) a = _a;
	// otherwise, use the arguments as the array
	else for( var i=0; i < arguments.length; i++ ) a[a.length] = arguments[i];
	// do the string replacements
	for( var i=0; i < a.length; i++) s = s.replace(new RegExp("\\{"+i+"\\}", "gi"), "<u>" + ((!qFormAPI.translation[a[i]]) ? a[i] : qFormAPI.translation[a[i]]) + "</u>");
	return s;
}

function _getURLParams(){
	var o = {}, u = document.location.href, i = u.indexOf("?"), x;
	// if there are no url params, return the empty array
	if( i == -1 ) return o;

	// otherwise, split the url params into an array
	var a = u.substring(i + 1).split("&");

	// loop through the array
	for( var j=0; j < a.length; j++ ){
		x = a[j].split("=");
		// if no equal sign is found, then the value is null
		if( x.length == 1 ){
			o[x[0]] = null;
		// otherwise grab the variable name and it's value and stick it in structure
		} else {
			// if the value doesn't exist, then create a new key
			if( !o[x[0]] ) o[x[0]] = unescape(x[1]);
			// otherwise, append the value
			else o[x[0]] += "," + unescape(x[1]);
		}
	}
	return o;
}

// language API
function _LanguageAPI(){
	this.instances = 0;
	this.objects = {};
}
LanguageAPI = new _LanguageAPI();

function Language(sLang){
	this.id = LanguageAPI.instances++;
	this.ref = "LanguageAPI.objects['" + this.id + "']";
	this.language = sLang;
	this.files = [];
	if( typeof this.language == "string" ) this.loadDictionary();
	this.phrases = {
		field: "primaryField",
		altField: "alternateField",
		validation: "NotNull",
		form: "frmExample",
		minLen: "6",
		maxLen: "10",
		yearLen: "4",
		phoneLen: "10",
		validCharLen: "7",
		validCharType: "numeric",
		maskLen: "10",
		maskFormat: "xxx-xxx-xxxx"
	}
}

Language.prototype.loadDictionary = function (){
	this.loadFile("general");
	this.loadFile("core.validation");
	this.loadFile("validation");
	this.loadFile("bits");
//	this.loadFile("");
}

Language.prototype.loadFile = function (sFile){
	document.write("<scr"+"ipt language=\"JavaScript1.2\" src=\"./lib/qforms/lang/" + this.language + "/msg." + sFile +  ".js\"><\/scr"+"ipt>")
	this.files[this.files.length] = sFile;
}

/*
Language.prototype.display2 = function (){
	var s = "";
	for( var i=0; i < this.files.length; i++ ) s += this.files[i] + " = " + !!qFormAPI.lang[this.files[i]] + "\n";
	alert(s);
}
*/

Language.prototype.getMessage = function (_c){
	var a = [], c = _c.split(":");
	// convert the extra arguments to an array
	if( (arguments.length == 2) && _t(arguments[1], "array") ) a = arguments[1];
	else if( arguments.length > 1 ) for( var i=1; i < arguments.length; i++ ) a[a.length] = arguments[i];
	return (_t(qFormAPI.lang[c[0]], "undefined") || _t(qFormAPI.lang[c[0]][c[1]], "undefined")) ? "An error has occurred. (Error code: " + c[1] + " [" + c[0] + "])" : "<b>" + c[1] + "</b>:" + qFormAPI.lang[c[0]][c[1]].replaceArgs(a);
}

Language.prototype.display = function (){
	var s = [];
	s[s.length] = this.getGeneral();
	s[s.length] = this.getCoreValidation();
	s[s.length] = this.getValidation();
	s[s.length] = this.getBits();

	document.write("<div style=\"border: 2px dotted black;\">");
	document.write("<h3 style=\"font-size: 24px;\">Translation of " + this.language.toUpperCase() + "</h3>");
	document.write(s.join("<br /><br />\n"));
	document.write("</div>");
}

Language.prototype.formatHeading = function (str){
	return "<span style=\"font-weight: bold; font-size: 18px;\">" + str + "</span>"
}

Language.prototype.getGeneral = function (){
	if( !qFormAPI.lang["general"] ) return "";

	var s = [];
	s[s.length] = this.formatHeading("General Messages");
	s[s.length] = this.getMessage("general:100");
	s[s.length] = this.getMessage("general:101", this.phrases.form);
	s[s.length] = this.getMessage("general:200", this.phrases.field);
	s[s.length] = this.getMessage("general:200.1", this.phrases.field, this.phrases.altField);
	s[s.length] = this.getMessage("general:201", this.phrases.field);
	s[s.length] = this.getMessage("general:210");
	s[s.length] = this.getMessage("general:300");
	s[s.length] = this.getMessage("general:301");
	s[s.length] = this.getMessage("general:301.1");
	s[s.length] = this.getMessage("general:400", this.phrases.validation);
	return s.join("<br />\n");
}

Language.prototype.getCoreValidation = function (){
	if( !qFormAPI.lang["core.validation"] ) return "";

	var s = [];
	s[s.length] = this.formatHeading("Core Validation Messages");
	s[s.length] = this.getMessage("core.validation:100");
	s[s.length] = this.getMessage("core.validation:101", this.phrases.validation);
	s[s.length] = this.getMessage("core.validation:150", "\n - [errors go here]");
	s[s.length] = this.getMessage("core.validation:151");
	s[s.length] = this.getMessage("core.validation:200", this.phrases.field);
	s[s.length] = this.getMessage("core.validation:201", this.phrases.field);
	s[s.length] = this.getMessage("core.validation:300", this.phrases.field);
	return s.join("<br />\n");
}

Language.prototype.getValidation = function (){
	if( !qFormAPI.lang["validation"] ) return "";

	var s = [];
	s[s.length] = this.formatHeading("Validation Messages");
	s[s.length] = this.getMessage("validation:isNotNull", this.phrases.field);
	s[s.length] = this.getMessage("validation:isEmail", this.phrases.field);
	s[s.length] = this.getMessage("validation:isPassword", this.phrases.field, this.phrases.minLen, this.phrases.maxLen);
	s[s.length] = this.getMessage("validation:isSame", this.phrases.field, this.phrases.altField);
	s[s.length] = this.getMessage("validation:isDifferent", this.phrases.field, this.phrases.altField);
	s[s.length] = this.getMessage("validation:isRange", this.phrases.field, this.phrases.minLen, this.phrases.maxLen);
	s[s.length] = this.getMessage("validation:isNumeric", this.phrases.field);
	s[s.length] = this.getMessage("validation:isAlpha", this.phrases.field);
	s[s.length] = this.getMessage("validation:isAlphaNumeric", this.phrases.field);
	s[s.length] = this.getMessage("validation:isDate.1", this.phrases.field);
	s[s.length] = this.getMessage("validation:isDate.2", this.phrases.field);
	s[s.length] = this.getMessage("validation:isDate.3", this.phrases.field, this.phrases.yearLen);
	s[s.length] = this.getMessage("validation:isDate.4", this.phrases.field);
	s[s.length] = this.getMessage("validation:isDate.5", this.phrases.field);
	s[s.length] = this.getMessage("validation:isCreditCard", this.phrases.field);
	s[s.length] = this.getMessage("validation:isPhoneNumber", this.phrases.field, this.phrases.phoneLen);
	s[s.length] = this.getMessage("validation:isLength", this.phrases.field, this.phrases.validCharLen, this.phrases.validCharType);
	s[s.length] = this.getMessage("validation:isSSN", this.phrases.field);
	s[s.length] = this.getMessage("validation:isState", this.phrases.field);
	s[s.length] = this.getMessage("validation:isZipCode", this.phrases.field);
	s[s.length] = this.getMessage("validation:isFormat.1", this.phrases.field, this.phrases.maskLen, this.phrases.maskFormat);
	s[s.length] = this.getMessage("validation:isFormat.2", this.phrases.field, this.phrases.maskFormat);
	s[s.length] = this.getMessage("validation:isFormat.3", this.phrases.field, this.phrases.maskLen, this.phrases.maskFormat);
	s[s.length] = this.getMessage("validation:isLengthGT", this.phrases.field, this.phrases.minLen);
	s[s.length] = this.getMessage("validation:isLengthLT", this.phrases.field, this.phrases.maxLen);
	return s.join("<br />\n");
}

Language.prototype.getBits = function (){
	if( !qFormAPI.lang["bits"] ) return "";

	var s = [];
	s[s.length] = this.formatHeading("Bits Messages");
	s[s.length] = this.getMessage("bits:100");
	return s.join("<br />\n");
}


