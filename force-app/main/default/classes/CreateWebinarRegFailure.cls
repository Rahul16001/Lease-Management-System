@isTest
global class CreateWebinarRegFailure implements HttpCalloutMock {    
   global HttpResponse respond(HttpRequest req) {
        HttpResponse res = new HttpResponse();
        res.setHeader('Content-Type', 'application/json');
        res.setBody('{"error": "Failure"}');
        res.setStatusCode(401);
        return res;
    }

}