@isTest
global class CreateWebinarRegCallout implements HttpCalloutMock{
     global HttpResponse respond(HttpRequest req)
    {
        throw new System.CalloutException('Mocked Callout Exception');
    }

}