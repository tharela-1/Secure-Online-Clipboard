# Secure-Online-Clipboard

This is a secure online clipboard application. This would be very helpful if we need to transfer the data from one device to another in a secure way and if we want that the data should not last permanently.

Front End: HTML, CSS, JS  
Back End: Node.js  
Database Used: MongoDB Atlas  
Deployment: This website is deployed on Railway.  
Deployment URL: https://secure-online-clipboard-production.up.railway.app/  

Project Timeline: May 14, 2026 - Dec 14, 2026 (for version 1.10.0)  

# Features:
1. Each clipboard has a unique 12 - digit clipboard ID and is given a random 12-digit revoke ID, owner ID, update ID, admin ID and recovery ID. The revoke ID, owner ID, update ID, admin ID and recovery ID need not be unique.
2. We can set a password for each clipboard
3. Users can view the password while they are entering it in the password field
4. Users can set the custom TTL based deletion of the clipboard content in the database
5. Users can set the custom read count and custom wrong password count (They also have a choice not to choose this)
6. Users can set the maximum updation limit (They also have a choice to leave it read-only)
7. The read and update operations are kept independent of each other
8. Passwords are hashed before storing in the database
9. Messages are encrypted before storing in the database
10. Both Server-side and client-side length validation, TTL validation, read count validation and wrong password count validation have been implemented to prevent client-side bypass of imput limits.
11. Even though the user sets a TTL of less than 30 seconds, the minimum TTL has been set to 30 seconds to give a meaningful lifecycle for the generated clipboard.
12. There is a feedback page to tell the feedback to the developer
13. Help Page to understand how to use this website and see the Privacy Policy and Terms of Service of this website
14. Users can copy the generated clipboard ID, revoke ID, owner ID, update ID, admin ID and the retrieved content to the clipboard in the computer
15. Users can download the retreived content as a text file (.txt file)
16. Welcome Page and Page Not Found Page are also present
17. Tab System is used in the clipboard page to have a clean UI layout - This helps avoiding long website in case of mobile view and having a clear layout and avoids lot of text in the same window in case of a desktop view
18. Basic anonymous usage analytics such as Number of clipboards generated, Number of reads, Number of updates, Number of clipboards deleted based on read count and wrong password attempts count and Number of clipboards deleted based on manual deletion to improve the reliability and performance of this website.
19. Concurrency handling has been implemented in read operations for read count based deletion and wrong password count based deletion and this concurrency handling has been implemented in update operations for update count and wrong password in update flow using MongoDB atomic functions like findOneAndUpdate(). Also race condition for clipboard ID has been handled by giving unique indexing for clipboard ID column and using a while loop with bounded retries mechanism and exception handling mechanism to ensure that unique clipboard IDs are generated properly.
20. Clipboards are automatically made inaccessible immediately after their expiry time, even though the deletion from the database may take some time.
21. Layered Heuristic based Recommendation feature has been added in the sender section to give recommended values for the users for the TTL, maximum Read count, maximum wrong password count and maximum update count. Users can edit the recommended values as well according to their needs.
22. Instant deletion of the clipboard feature has been given to let the users delete their clipboard immediately by using their clipboard ID, password and revoke ID. Race conditions in Revoke operations has been handled by using the atomic operations like findOneAndDelete().
23. Users will get alert messages when the user's internet get disconnected and presses any button that involves connection with the database.
24. The owner of the clipboard can see the message and the meta data of the website by going to the owner tab and entering the clipboard ID, password and owner ID. If all these are found to be correct then the owner can see the message and meta data of the clipboard but not password and encryption related details. Here also the race condition has been handled for wrong password attempts using MongoDB atomic operations findOneAndUpdate(). Necessary backend TTL validation has been done in the Owner section to the make the expired clipboard inaccessible even if it takes some time for the expired document to get deleted from the database.
25. IP Level Rate Limiting has been implemented. Dual Layer Rate Limiting of 3 req / 5 sec + 4 req / 8 sec for Create clipboard, Update Clipboard and Send Feedback and Single Layer Rate Limiting of 3 req / 3 sec has been implemented for the Read Clipboard, Instant Delete(Revoke) Clipboard and Owner Section operations.
26. If a clipboard can't be given a unique ID at the time of creation, then it retries for the configured number of times then if its still not able to give then it gives a HTTP 503 status code (Service Unavailable) error to the user.
27. The AES encryption key pool's number of keys can be configured in the environment variables.
28. Users can now change the Revoke ID, Owner ID, Update ID and Recovery ID using the admin ID by entering the correct clipboard Id + password + admin ID. If all these are correct then the users can change these IDs.
29. If users forget the clipboard's password they can recover it using the recovery ID i.e., correct clipboard ID + recovery ID can recover the clipboard, if clipboard exists. Recovering the clipboard refers to resetting of the clipboard's password so that the users can access it with the new password.
 
# Versions:
*Ver 1.0.0*: It is the basic version of the project. Only some of the features listed above are implemented. But user has to calculate the TTL in seconds and enter it. Users can enter upto 1000 characters per clipboard.  

*Ver 1.0.1*: This is the second version of this project. The issue of user calculating the time needed and entering it in seconds has been resolved by letting the user to enter the required hours, minutes and seconds and the time in seconds has been calculated from that by the website itself. The character limit per clipboard has been increased from 1000 to 2500.  

*Ver 1.0.2*: This is the third version of this project. The option for viewing the passwords that the user enters in the input field has been enabled. If you press the Show Password button then the text of the button changes from Show Password to See Now and you can see the password that you have typed for 5.5 seconds. During the view time, you can't edit the password that you have entered in the password field. After that the text of the button changes back to Show Password. Then you can edit the password that you have entered in the password field. When the text of the button in the sender section's password field has the text Show Password at that time you can type / edit the password entered in the password field in the sender section. When the text of the button in the sender section's password field is See Now, you can't edit the password that you have entered in the password field in the sender section. Similarly for the receiver section also this feature has been implemented. To improve the security, the limit of the maximum length of password for a clipboard being sent has been increased from 15 characters to 64 characters. Minor UI/UX improvements have been done i.e., Slight animations have been added to the buttons when hovered and when pressed. The copy text button and the copy code when clicked will not show an alert. The text of the button will change to Copied! on clicking and will change back to the original text (copy text and copy code) after 2.5 seconds i.e., 2500 ms. The website interface has been upgraded.  

*Ver 1.0.3*: This is the fourth version of this project. Major security fixes have been done: Server side length validation, Server side TTL validation, Server side read count validation and Server side wrong password count validation have been added with the already existing client-side length validation, client-side TTL validation, client-side read count validation and client-side wrong password count validation to prevent client-side bypass of input limits. TTL Fixes have been done: Giving Minimum TTL of 30 seconds even though the user sets below it so that the clipboard content the user sends can get a meaningful lifecycle.

*Ver 1.0.4*: This is the fifth version of this project. Here UI improvement has been done. Instead of having both sender and receiver section side by side in case of a desktop / laptop and one below the other in case of a mobile, the Tab System has been implemented. By clicking the sender button (tab) we can go to the sender's section and by clicking the receiver button (tab) we can go to the receiver's section. Also the UI Clarity improvements have been done.

*Ver 1.1.0*: This is the sixth version of this project. Here new feature of updating the clipboard contents has been introduced i.e., users can choose whether they want the contents of the clipboard to be read-only or editable and they can set the maximum update limit as well to it. If users allow unlimited read count, then they can set the maximum update limit to a maximum of 2049 times. But if they opt for having read count limit then the update count limit maximum value can be only till the read count limit.  

*Ver 1.2.0*: This is the seventh version of this project. Here analytics collection feature has been implemented to collect the basic anonymous usage analytics such as the Number of clipboards generated, Number of reads, Number of updates, Number of clipboards deleted based on read count and wrong password attempts count to improve the reliability and performance of this website. Improved read count limit enforcement logic to ensure consistent handling when the configured read count limit is reached.

*Ver 1.2.1*: This is the eighth version of this project. In this version the Race Conditions in read operations have been fixed for read count based deletion  using database atomic operations like findOneAndUpdate().

*Ver 1.2.2*: This is the ninth version of this project. In this version the Race Conditions in read operations have been fixed for wrong password count based deletion using database atomic operations like findOneAndUpdate().

*Ver 1.2.3*: This is the tenth version of this project. In this version the Race Conditions in the generation of clipboard ID has been fixed by giving unique index to clipboard ID and using a while loop with error handling mechanism to avoid race conditions in the generation of the clipboard ID.

*Ver 1.2.4*: This is the eleventh version of this project. In this version the Race Conditions in update operations have been fixed for update count using database atomic operations like findOneAndUpdate(). In Feedback and Help Pages, the Back button on top is changed to Home. In the welcome page, the button *Go to Clipboard Page* has been brought to top for easy access.

*Ver 1.3.0*:  This is the twelfth version of this project. In this version Layered Heuristic based Recommendation feature (with a total of 9 layers) has been added in the sender section to give recommended values for the users for the TTL, maximum Read count, maximum wrong password count and maximum update count. Users can edit the recommended values as well according to their needs.

*Ver 1.4.0*: This is the thirteenth version of this project. In this version, instant deletion of the clipboard feature has been implemented. Now when users generate a clipboard, they get 2 IDs. One is the clipboard ID and other is the revoke ID. Both IDs are of 12 digits only. To do the instant deletion of the clipboard users have to go to the Revoke Tab in the Clipboard Page and enter the clipboard ID, password and the revoke ID. If all the required details are found to be correct then the instant deletion of the clipboard takes place. Also Race conditions in Revoke operations has been handled by using the atomic operations like findOneAndDelete().

*Ver 1.4.1*: This is the fourteenth version of this project. In this version, the issue of silent failing of the website when the user's internet get disconnected and presses any button that involves connection with the database has been resolved. Server selection Timeout and connect Timeout have been set at a limit of 7500 ms i.e., 7.5 sec. This is to prevent prolonged waits when the database is not reachable.  

*Ver 1.5.0*: This is the fifteenth version of this project. In this version, a new feature of owner managing message and meta data has been added. i.e., whenever a clipboard is created here after the user gets 3 IDs. One is the clipboard ID, the second is the revoke ID and the third is the owner ID. The owner can see all the details of the clipboard except the password and the encryption data stored like authTag, iv etc., but he can see all the details related to the message, TTL, read count, wrong password attempt count, update count and revoke id details. Also the wrong password attempts if any done to see the owner's details that are also counted towards wrong password attempts. This is applicable only if clipboard ID and the owner ID both are found to be correct. Race conditions have been handled in the wrong password attempt count using MongoDB atomic operattions findOneAndUpdate(). The owner can only view the message and the meta data of the clipboard by using the Owner Tab.  

*Ver 1.5.1*: This is the sixteenth version of the project. In this version, backend TTL validation in Owner Section also has been implemented i.e., if the clipboard has got expired then the data won't be accessible even if it takes some time for the expired document to get deleted from the database.  

*Ver 1.5.2:* This is the seventeenth version of this project. In this version, the backend validation of the message sent in feedback is done better and now it does not acccept any empty string or string that contains only whitespaces. There must be atleast one non-space character to send the feedback message.

*Ver 1.6.0:* This is the eighteenth version of this project. In this version Rate Limiting for all the end points have been implemented. Also major and minor bug fixes have been done. IP Level Rate Limiting has been implemented. Dual Layer Rate Limiting of 3 req / 5 sec + 4 req / 8 sec for Create clipboard, Update Clipboard and Send Feedback and Single Layer Rate Limiting of 3 req / 3 sec has been implemented for the Read Clipboard, Instant Delete(Revoke) Clipboard and Owner Section operations. Bug related to Owner section deletion of clipboard at the nth wrong password attempt has been fixed. Then in the Recommendation System, there was a bug regarding the recommendation of source code which has also been fixed.

*Ver 1.6.1:* This is the nineteenth version of this project. In this version minor bug fixes have been done. If a clipboard can't be given a unique ID at the time of creation, then it retries for the configured number of times then if its still not able to give then it gives a HTTP 503 status code (Service Unavailable) error to the user. But before this version it was keep on trying indefinitely. Now this bug has been fixed.

*Ver 1.6.2:* This is the twentieth version of this project. In this version the concurrency handling has been done for wrong password count in update operations. This version makes the completion of concurrency handling across all the end points in this project.

*Ver 1.6.3:* This is the twenty-first version of this project. In this version, the 5-key AES encryption architecture has been generalised to n-key AES encryption architecture. Previously till Ver 1.6.2 we had a 5-key setup and we chose a random key from the 5-key pool. But now its n-key i.e., we can even give 10-key or 15-key as well and the configuration can be set in the environment variables.

*Ver 1.6.4:* This is the twenty-second version of this project. In this version, the one more rule has been added in the recommendation system i.e., some length patterns of hex chars of length 16, 24, 32, 48, 64, 128 are added and considered as key based patterns i.e., the key may be stored as hex chars and is given the second priority i.e., below OTP and above passwords. The following configuration has been given: TTL between 2 min and 3 min, only 1 read count, max of 2 wrong password attempts and max 1 update is allowed. Users can edit as per their needs. Still the recommendation system is rule-based heuristic only so sometimes recommendations may be inaccurate and users can alter them before creating the clipboard. Till Ver 1.6.3 the recommendation system was 9-layered but now it has become 10-layered because of this extra rule addition.

*Ver 1.7.0:* This is the twenty-third version of this project. In this version, the concept of update ID has been introduced. Till Ver 1.6.4 users can update the clipboard's content with the help of clipboard ID and password itself but now onwards they need clipboard ID + password + update ID to update the clipboard's contents. Till Ver 1.6.4 there was only 3 IDs per clipboard: clipboard ID, revoke ID and owner ID but from now on every clipboard has 4 IDs: clipboard ID, revoke ID, owner ID and update ID.

*Ver 1.8.0:* This is the twenty-fourth version of this project. In this version, the concept of admin ID has been introduced. Till Ver 1.7.0 users weren't able to modify any of the revoke ID, update ID or owner ID. But now this admin ID allows the users to modify them. Concurrency handling and Dual Layer Rate Limiting has been implemented here as well. Wrong password attempts will be counted if any performed through these endpoints, if the clipboard has been configured accordingly. But from now on, the users can modify these IDs revoke ID, update ID and owner ID using these details: clipboard ID + password + admin ID. If all are correct then these IDs can be changed.

*Ver 1.9.0:* This is the twenty-fifth version of the project. In this version, the concept of recovery ID has been introduced. If the user forgets the password of the clipboard, they can retrieve it using the recovery ID but the level of access what they are able to get depends on what are all the other credentials they have. The recovery ID is stored as HMAC-SHA-256 hash in the database and not as a plaintext. The users can't see the recovery ID in the Owner Tab. The recovery ID is shown to the users only at the time of clipboard creation. Dual layer Rate Limiting has been implemented in this endpoint to prevent misuse of this endpoint.

*Ver 1.10.0:* This is the twenty-sixth version of this project. In this version, in the Admin section, Change of Recovery ID permit has been given. Dual layer Rate Limiting has been implemented in this endpoint to prevent misuse of this endpoint. The users can modify the recovery ID also using these details: clipboard ID + password + admin ID. If all are correct then recovery ID also can be changed. This feature was not there till Ver 1.9.0 but now its implemented.

# Limitations:
1. Caching has not been implemented so all the requests will go to the database directly.
2. To give the recommendations for the TTL, maximum read count, maximum wrong password attempt count and maximum update count Heuristic Rule-based recommendation system is used. So the generated information may sometimes be inaccurate.
