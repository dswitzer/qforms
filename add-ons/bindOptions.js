function _field_bindOptions(oStruct){
	if( typeof this.bindOptionsCount == "undefined" ) this.bindOptionsCount = 0; 
	var x = this.qForm._name + "_" + this.name.toLowerCase() + "_" + this.bindOptionsCount;
	if( typeof this.boundContainers == "undefined" ) this.boundContainers = [];
	this.boundContainers[this.boundContainers.length] = x;

	// copy objects from the select box into the container object
	qFormAPI.containers[x] = {};
	for( key in oStruct ){
		qFormAPI.containers[x][key] = oStruct[key];
	}
}
Field.prototype.bindOptions = _field_bindOptions;

