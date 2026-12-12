/* if the Function.apply method doesn't exist, create it */
if( Function.prototype.apply == null ){
	Function.prototype.apply = function(thisobj, args){
		var isNull = !(thisobj != null && typeof thisobj == "object" && !!thisobj.constructor), ia = (typeof args == "object" && !!args.length) ? args.length : 0;
		
		// create an id
		var id = "$apply";

		// if the object isn't null, then create a pointer
		if( !isNull ){
			// create a unique id for this instance
			var t = new Date().getTime().toString();
			id += t.slice(t.length-8, t.length) + '.' + Math.random().toString().slice(2,10);

			// make this function a temporary method of the object
			thisobj.constructor.prototype[id] = this;
			// update the reference to the function
			thisobj[id];
		} else {
			thisobj = { };
			thisobj[id] = this;
		}
		
		var r;
		
		switch( ia ){
			case 0: r=thisobj[id](); break;
			case 1: r=thisobj[id](args[0]); break;
			case 2: r=thisobj[id](args[0],args[1]); break;
			case 3: r=thisobj[id](args[0],args[1],args[2]); break;
			case 4: r=thisobj[id](args[0],args[1],args[2],args[3]); break;
			case 5: r=thisobj[id](args[0],args[1],args[2],args[3],args[4]); break;
			// otherwise create a string that you'll execute
			default:
				var fn = "thisobj[id]( ";
				for( var i=0; i < args.length; i++ ) fn += "args[" + i + "],";
				r = eval(fn.substring(0, fn.length-1) + ");");
			break;
		}

		// delete the temporary marker
		if( !isNull )	delete thisobj.constructor.prototype[id];
		return r;
	}
}

/* if the Function.call method doesn't exist, create it */
if( Function.prototype.call == null ){
	Function.prototype.call = function(thisobj){
		var a = [];
		for( var i=1; i < arguments.length; i++ ) a[a.length] = arguments[i];
		return this.apply(thisobj, a);
	}
};
