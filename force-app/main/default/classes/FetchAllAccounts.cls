public with sharing class FetchAllAccounts {
    @AuraEnabled(cacheable=true)
    public static List<Account> getAccounts() 
    {
        return [SELECT Id,Name FROM Account];
    }
}