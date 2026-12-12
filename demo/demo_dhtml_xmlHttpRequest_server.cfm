<cfsilent>
	<!---//
		this template will process your AJAX request
	//--->

	<!---// here's a list of usernames already being used //--->
	<cfset lstUsernames = "demo|guest|admin|dswitzer">

	<!---// get the value of the field supplied //--->
	<cfset sFieldValue = trim(toString(getHTTPRequestData().content))>

	<!---// if the username supplied is already in use, you should throw error //--->
	<cfif listFindNoCase(lstUsernames, sFieldValue, "|") gt 0>
		<cfset sError = true>
	<cfelse>
		<cfset sError = false>
	</cfif>

</cfsilent><cfoutput>#sError#</cfoutput>