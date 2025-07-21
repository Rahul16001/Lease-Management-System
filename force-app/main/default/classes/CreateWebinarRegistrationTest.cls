@isTest
public class CreateWebinarRegistrationTest {
    
   static CreateWebinarRegistration.CreateWebinarRegistrationsRequest request;
    
   static
   {
        request = new CreateWebinarRegistration.CreateWebinarRegistrationsRequest();
        request.firstname = 'John';
        request.lastname = 'Doe';
        request.email = 'john.doe@example.com';
        request.company = 'Tech Corp';
        request.webinarID = 'WB123456';
        request.jobTitle = 'Software Engineer';
        request.favoriteColor = 'Blue';
        request.watchedMovies = 'Inception, The Matrix';
        request.mcc = '123';
    }
    
    @isTest
    public static void testCreateWebRegSuccess()
    {
        Test.setMock(HttpCalloutMock.class,new CreateWebinarRegSuccess());
        CreateWebinarRegistration.CreateWebinarRegistrationsResult response = CreateWebinarRegistration.createWebReg(request);
        System.debug(response.success);
        System.debug(response.calloutResult);
        System.assertEquals(true,response.success);
        System.assertEquals('Success',response.calloutResult);
    }
    
    @isTest
    public static void testCreateWebRegFailure()
    {
        Test.setMock(HttpCalloutMock.class,new CreateWebinarRegFailure());
        CreateWebinarRegistration.CreateWebinarRegistrationsResult response = CreateWebinarRegistration.createWebReg(request);
        System.debug(response.success);
        System.assertEquals(false,response.success);
        System.assertEquals('Error: Status Code 401 - {"error": "Failure"}', response.calloutResult);
    }
    
    @isTest
    public static void testCreateWebRegSuccessInvalidBody()
    {
        Test.setMock(HttpCalloutMock.class, new CreateWebinarRegSuccessInvalidBody());
        CreateWebinarRegistration.CreateWebinarRegistrationsResult response = CreateWebinarRegistration.createWebReg(request);
        System.assertEquals(false,response.success);
        System.assertEquals('Error{"error": "Invalid Data"}',response.calloutResult);
        
    }
    
    @isTest
    public static void testCreateWebRegSuccessCalloutException()
    {
        Test.setMock(HttpCalloutMock.class, new CreateWebinarRegCallout());
        CreateWebinarRegistration.CreateWebinarRegistrationsResult response = CreateWebinarRegistration.createWebReg(request);
        System.assertEquals(false,response.success);
        String expectedMessage = 'Error: Callout Exception - Mocked Callout Exception';
        System.assertEquals(expectedMessage,response.calloutResult);
    }

}