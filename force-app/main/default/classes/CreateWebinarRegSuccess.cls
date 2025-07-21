@isTest
global class CreateWebinarRegSuccess implements HttpCalloutMock {
    
    global HttpResponse respond(HttpRequest req) {
        HttpResponse res = new HttpResponse();
        res.setHeader('Content-Type', 'application/json');
        res.setBody('{"message": "Success"}');
        res.setStatusCode(200);
        return res;
    }

}