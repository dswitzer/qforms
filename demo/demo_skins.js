/*
	skin code concept, idea taken from code seen at:
	http://www.ericd.net/styled_form/
*/
var sSkinImgPath = "./skins/";
var bHideElements = true;

_q.prototype.allowSkinning = function (){
	return (document.createElement);
}

qForm.prototype.setSkin = function (t, s){
	if( this.$status == null || !qFormAPI.allowSkinning() ) return false;
	// convert parameters to lowercase
	var sType = t.toLowerCase(), sSkin = s.toLowerCase();
	var f;

	// loop through the fields, looking for matching types
	for( var i=0; i < this._fields.length; i++ ){
		f = this[this._fields[i]];
		if( f.type == sType ){
			f.setSkin(sSkin);
		}
	}
}

Field.prototype.setSkin = function (s){
	if( !qFormAPI.allowSkinning() ) return false;
	this.skin = s.toLowerCase();
	if( this.isArray() ){
		for( var i=0; i < this.obj.length; i++ ){
			qFormAPI.drawSkin(this, this.skin, i);
		}
	} else {
		qFormAPI.drawSkin(this, this.skin);
	}
}

// you've got to refresh the skins any time the setValue() method is invoked
Field.prototype.onSetValue = function (){ this.refreshSkin(); }

Field.prototype.refreshSkin = function (){
	// only refresh the skin if a field's been skinned
	if( !qFormAPI.allowSkinning() && _t(this.skin, "string") ) return false;

	var sValue = this.getValue(), s;
	if( this.isArray() ){
		// find the current selected value
		for( var j=0; j < this.obj.length; j++ ){
			s = (sValue.listItemExists(this.obj[j].value)) ? "on" : "off";
			qFormAPI.setSkinImgStatus(s, this, j);
		}
	} else {
		s = (sValue == o.obj.value) ? "on" : "off";
		qFormAPI.setSkinImgStatus(s, this);
	}
}

_q.prototype.drawSkin = function (o, s, _i){
	if( !this.allowSkinning() ) return false;
	var oField = o.obj;
	var oImg = document.createElement("img");
	var sEvent = "qFormAPI.skinToggleElement(" + o.pointer + ", " + _i + ");";
	if( _t(_i, "number") ) oField = oField[_i];

	oImg.src = sSkinImgPath + s + "_" + ((oField.checked)?"on":"off") + ".gif";
	oImg.id = o.name + "_skinImgElement";
	oImg.onclick = new Function(sEvent);
//	oImg.setAttribute("onkeypress","toggleCheckbox(this,event.keyCode,'StyledCheckbox"+checkboxIndex+"');");

	oField.parentNode.insertBefore(oImg, oField);
	if( bHideElements ) oField.style.display = "none"
}

_q.prototype.skinToggleElement = function (o, _i){
	if( !this.allowSkinning() ) return false;
	var oField = o.obj;
	if( _t(_i, "number") ) oField = o.obj[_i];

/*
	// if using IE
	if( oField.fireEvent ) oField.fireEvent("onclick");
	else if( oField.dispatchEvent ){
		// create a W3C left-click mouse event
		var oEvent = document.createEvent("MouseEvents");
		oEvent.initMouseEvent("onclick", true, true, window, 1, 1, 1, 1, 1, false, false, false, false, 0, null);
		// fire the mouse event on the element
		oField.dispatchEvent(oEvent);
	}
*/

	// if this is a radio element, then there are some special rules
	// you have to abid by.
	// 1) can't unselect selected item
	// 2) you must remove image effect from the previous selected item
	if( o.type == "radio" ){
		var sValue = o.getValue();
		// if the value is equal to the current item clicked, cancel request
		if( sValue == oField.value ) return false;

		// find the current selected value
		for( var j=0; j < o.obj.length; j++ ){
			if( o.obj[j].value == sValue ){
				this.setSkinImgStatus("off", o, j);
				break;
			}
		}
	}

	if( oField.checked ){
		oField.checked = false;
		this.setSkinImgStatus("off", o, _i);
	} else {
		oField.checked = true;
		this.setSkinImgStatus("on", o, _i);
	}
}

_q.prototype.setSkinImgStatus = function (s, o, _i){
	if( !this.allowSkinning() ) return false;
	var sImg = sSkinImgPath + o.skin + "_" + s + ".gif";
	var oField = o.obj;
	if( _t(_i, "number") ) oField = o.obj[_i];
	oField.previousSibling.src = sImg;
}
