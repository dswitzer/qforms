/******************************************************************************
 qForm JSAPI: Validation Library

 Author: Dan G. Switzer, II
 Build:  200
******************************************************************************/
qFormAPI.include("ext/masks"); // make sure the "Masks" library is loaded

// Field setMaxLength() method
Field.prototype.setMask = function (m, t){
	this.$mask = new Mask(m, t);
	this.$mask.attach(this.obj);
	return true;
}

Field.prototype.applyMask = function (){
	this.setValue(this.$mask.format(this.getValue()), null, false);
	return true;
}
