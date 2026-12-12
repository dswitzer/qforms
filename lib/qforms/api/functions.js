/******************************************************************************
 qForm JSAPI: Functions Library

 Author: Dan G. Switzer, II
 Build:  200
******************************************************************************/
function _sic(_s, _t){
	var s = _param(_s), t = _param(_t, "numeric").toLowerCase();

	switch( t ){
		case "numeric":
			s = s.replace(new RegExp("\\d+", "gi"), "");
		break;

		case "alpha":
			s = s.replace(new RegExp("[^A-Za-z]+", "gi"), "");
		break;

		case "alphanumeric":
			s = s.replace(new RegExp("\\W+", "mi"), "");
		break;
		
		default:
			s = s.replace(new RegExp("[^" + t + "]+", "gi"), "");
		break;
	}

	return s;
}
_stripInvalidChars = _sic;

function _isLength(_s, _l, _t){
	var s = _param(_s), l = _param(_l, 10, "number"), t = _param(_t, "numeric");
	return (_sic(s, t).length == l);
}

function _sortOptions(_o, _s, _b){
	var s = _param(_s, "asc"), b = _param(_b, true, "boolean");
	if( s != "asc" && s != "desc" ) s = "asc";
	var orderAsc = (s == "asc"), o = _o.options;

	// loop through all the options and sort them asc
	for( var i=0; i < o.length; i++ ){
		for( var j=0; j < o.length-1; j++ ){
			// if an option is greater than the next option, swap them
			if( (orderAsc && (b && o[j].text > o[j+1].text) || (!b && o[j].value > o[j+1].value)) || (!orderAsc && (b && o[j].text < o[j+1].text) || (!b && o[j].value < o[j+1].value)) )
				_swapOptions(o[j], o[j+1]);
		}
	}
	return true;
}

function _swapOptions(o1, o2){
	if( !!o1.swapNode ) o1.swapNode(o2);
	else {
		var t = o1.text, v = o1.value, d = o1.defaultSelected, s = o1.selected;
		o1.text = o2.text; o1.value = o2.value; o1.defaultSelected = o2.defaultSelected; o1.selected = o2.selected;
		o2.text = t; o2.value = v; o2.defaultSelected = d; o2.selected = s;
	}
	return true;
}

function _transferOptions(_f1, _f2, _s, _t, _i, _r){
	var s = _param(_s, true, "boolean"), t = _param(_t, "selected").toLowerCase(), i = _param(_i, true, "boolean"), r = _param(_r, false, "boolean");
	if( t != "all" && t != "selected" ) t = "selected";

	var doAll = (t == "all");

	if( _f1.type.substring(0,6) != "select" ) return alert("This method is only available to select boxes. \nThe field \"" + _f1.name + "\" is not a select box.");
	if( _f2.type.substring(0,6) != "select" ) return alert("This method is only available to select boxes. \nThe field \"" + _f2.name + "\" is not a select box.");

	// clear the select box
	if( r ) _f2.length = 0;

	for( var j=0; j < _f1.length; j++ ){
		// if the current option is selected, move it
		if( doAll || _f1.options[j].selected ){
			_f2.options[_f2.length] = new Option(_f1.options[j].text, _f1.options[j].value, false, i);
			_f1.options[j] = null;
			j--; // since you just deleted a option, redo this array position next loop
		}
	}

	// if sorting the fields	
	if( s ) _sortOptions(_f2);
	return true;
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

function _getEventType(t){
	// the default event type
	var s = "onblur";
	// if this is a checkbox & radio button, run event during the onclick event
	if( "checkbox,radio".listItemExists(t) ) s = "onclick";
	// if this is a select box, run event during onchange
	else if( t.substring(0,6) == "select" ) s = "onchange";
	return s;
}

