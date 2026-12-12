<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN">

<html>
<head>
	<title>WDDX Results</title>
</head>

<body>

<cfif isDefined("form.wddxPacket")>
	<cftry>
		<!---//
			turn the WDDX XML packet into a native CF structure
		//--->
		<cfwddx action="WDDX2CFML" input="#form.wddxPacket#" output="stChangedFields">
		
		<!---//
			now you can do whatever with your changed fields
		//--->
		<cfdump var="#stChangedFields#" label="Changed Fields">
		
		<cfcatch type="any">
			<h3>
				WDDX Packet appears invalid
			</h3>
		</cfcatch>
	</cftry>
</cfif>

</body>
</html>
