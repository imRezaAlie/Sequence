# Sequence 2.0.0 test

```seq
title Order request
actor User
participant "Order API" as API
database DB
bottomparticipants
participantspacing 20
autonumber 10
User->API:Submit order
activate API
API->DB:Store order
DB-->API:Saved
alt Success
API-->User:Accepted
else Failure
API-->User:Error
end
deactivateafter API
autonumber off
space 2
divider Synchronization
API<->DB:Sync
note over API,DB:Completed\nlocally
```
