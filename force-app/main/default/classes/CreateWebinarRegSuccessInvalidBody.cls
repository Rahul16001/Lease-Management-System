@isTest
global class CreateWebinarRegSuccessInvalidBody implements HttpCalloutMock {
    global HttpResponse respond(HttpRequest req)
    {
        HttpResponse res = new HttpResponse();
        res.setHeader('Content-Type', 'application/json');
        res.setBody('{"error": "Invalid Data"}');
        res.setStatusCode(200);
        
        return res;
    }

}