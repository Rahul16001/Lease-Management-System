trigger ClosedOpportunityTrigger on Opportunity (after update) {

    Set<Id> updatedUnitsId = new Set<Id>();

    for(Opportunity o : Trigger.new)
    {
        if(o.StageName == 'Closed Won')
        {
            updatedUnitsId.add(o.Unit__c);
        }
    }

    List<Product2> closedOpportunityUnits = [SELECT Id,Lease_Status__c FROM Product2 WHERE Id IN :updatedUnitsId];

    for(Product2 unit : closedOpportunityUnits)
        {
            unit.Lease_Status__c = 'Leased';
        }

        update closedOpportunityUnits;

}