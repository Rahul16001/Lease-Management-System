global class CreateWebinarRegistration {
    @InvocableMethod(label='Get Registration Records' description='Creates Webinar.net registration after AE form submission.')
    global static void createWebinarReg(List<CreateWebinarRegistrationsRequest> regValues) {
        List<CreateWebinarRegistrationsResult> results = new List<CreateWebinarRegistrationsResult>();
        for (CreateWebinarRegistrationsRequest webinarString : regValues) {
            system.debug(webinarString);
            results.add(createWebReg(webinarString));
        }
    }
    public static CreateWebinarRegistrationsResult createWebReg(CreateWebinarRegistrationsRequest request) {
        CreateWebinarRegistrationsResult result = new CreateWebinarRegistrationsResult();
        string fName = request.firstname;
        string lName = request.lastname;
        string email = request.email;
        string company = request.company;
        string webinarID = request.webinarID;
        string jobTitle = request.jobTitle;
        string favoriteColor = request.favoriteColor;
        string watchedMovies = request.watchedMovies;
        string mcc = request.mcc;
        Http http = new Http();
        HttpRequest hRequest = new HttpRequest();
        hRequest.setEndpoint('callout:Account_Engagement_Webinar/' + webinarID + '/registrants');
        hRequest.setMethod('POST');
        hRequest.setHeader('Content-Type', 'application/json');
 
        JSONGenerator gen = JSON.createGenerator(true);
        gen.writeStartObject();
        gen.writeFieldName('fields');
        gen.writeStartArray();
        gen.writeStartObject(); gen.writeStringField('key', 'firstName'); gen.writeStringField('value', fName); gen.writeEndObject();
        gen.writeStartObject(); gen.writeStringField('key', 'lastName'); gen.writeStringField('value', lName); gen.writeEndObject();
        gen.writeStartObject(); gen.writeStringField('key', 'emailAddress'); gen.writeStringField('value', email); gen.writeEndObject();
        gen.writeStartObject(); gen.writeStringField('key', 'company'); gen.writeStringField('value', company); gen.writeEndObject();
        gen.writeStartObject(); gen.writeStringField('key', 'jobTitle'); gen.writeStringField('value', jobTitle); gen.writeEndObject();
        gen.writeStartObject(); gen.writeStringField('key', 'favoriteColor'); gen.writeStringField('value', favoriteColor); gen.writeEndObject();
        gen.writeStartObject(); gen.writeStringField('key', 'watchedMovies'); gen.writeStringField('value', watchedMovies); gen.writeEndObject();
        gen.writeEndArray();
        gen.writeStringField('mcc', mcc);
        gen.writeEndObject();
        string jsonString = gen.getAsString();
        system.debug('JSON Payload: ' + jsonString);
        hRequest.setBody(jsonString);
        try {
            HttpResponse response = http.send(hRequest);
            System.debug('Response :: ' + response.getBody());
            if (response.getStatusCode() >= 200 && response.getStatusCode() <= 299) {
                result.calloutResult = 'Success';
                result.success = true;
                if (response.getBody().contains('error')){
                    result.calloutResult = 'Error' + response.getBody();
                    result.success = false;
                }
            } else {
                result.calloutResult = 'Error: Status Code ' + response.getStatusCode() + ' - ' + response.getBody();
            }
        } catch (System.CalloutException e) {
            result.calloutResult = 'Error: Callout Exception - ' + e.getMessage();
            System.debug(LoggingLevel.ERROR, 'Callout Error: ' + e.getMessage() + '\nStack Trace: ' + e.getStackTraceString());
        }
        return result;
    }
    global class CreateWebinarRegistrationsResult {
        @InvocableVariable
        global string calloutResult;
        @InvocableVariable
        global Boolean success;
        public CreateWebinarRegistrationsResult(){
            success = false;
        }
    }
    global class CreateWebinarRegistrationsRequest {
        @InvocableVariable(required=true) global string firstname;
        @InvocableVariable(required=true) global string lastname;    
        @InvocableVariable(required=true) global string email;    
        @InvocableVariable(required=true) global string company;       
        @InvocableVariable(required=true) global string webinarID;  
        @InvocableVariable(required=false) global string jobTitle;
        @InvocableVariable(required=false) global string favoriteColor;
        @InvocableVariable(required=false) global string watchedMovies;
        @InvocableVariable(required=false) global string mcc;
    }  
}