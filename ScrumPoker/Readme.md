This was the input to AI agents:






I want to create end to end app for scrum poker:

Requirements:

Backend

- .NET 10 API
- DB Redis
- DDD style architecture 
- Main Entity ScrumRoom
- Anybody accessing app, can create Scrum room and become admin of the room
- Endpoint to create room
- After room is created admin can just copy paste link from web page and give it others to join
- Join to the room endpoint should be possible for anybody who has link, also it should be possible to remember users by cookie, name of every joined user should be input to this endpoint
- Users should be possible to vote in room at any point in time
- Admin is the only one allowed to reset voting
- Admin should have option to delete the room
- Use best practices of clean coding in .net and DDD

Fronted 

- Angular version 21
- on home page user should be able to see currently active rooms where he joined, on backend users are not strong entities, that means that this info should be stored in local storage
- when clicking on room content page should open showing names of all participants, their current votes and on top of course cards for user to vote, offered values should be 0.5, 1, 3, 5, 8, 15, infinity with proper sign
- as described on backend admin should have option to reset votes and to delete the room

Solution structure
Create one solution called ScrumPocker in subfolder of currently selected  folder
Create all .net projects needed including UI angular project as part of that solution 

Deployment preparation

- Make API and UI containerized with docker, plus create one docker compose which will also be able to spawn reds instance so application can be tested locally with any additional setup
