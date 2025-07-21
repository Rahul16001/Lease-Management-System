public with sharing class FetchAllUnits {
    @AuraEnabled(cacheable=true)
    public static List<Product2> getUnits()
    {
        return [SELECT Id,Name From Product2 WHERE Lease_Status__c='Available' Order by Name];
    }
}