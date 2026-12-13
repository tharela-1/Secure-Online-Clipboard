const http = require('http')
const fs = require('fs')
const querystring = require('querystring')
const crypto = require('crypto')
const mongodb = require('mongodb')
const bcrypt = require('bcrypt')
require('dotenv').config()
const MongoClient = new mongodb.MongoClient(process.env.MONGO_URI, {
  serverSelectionTimeoutMS: 7500, connectTimeoutMS: 7500
})

// Let's apply the rate limiting concept here
const rlmap1 = new Map() // Create Layer 1
const rlmap2 = new Map() // Create Layer 2
const rlmap3 = new Map() // Feedback Layer 1
const rlmap4 = new Map() // Feedback Layer 2
const rlmap5 = new Map() // Update Layer 1
const rlmap6 = new Map() // Update Layer 2
const rlmap7 = new Map() // Read Operation
const rlmap8 = new Map() // Delete Operation
const rlmap9 = new Map() // Owner Operation
// Admin Tab Rate Limiting
const rlmap10 = new Map() // Update Revoke id
const rlmap11 = new Map() // Update Revoke id
const rlmap12 = new Map() // Update Owner id
const rlmap13 = new Map() // Update Owner id
const rlmap14 = new Map() // Update Update id
const rlmap15 = new Map() // Update Update id
const rlmap18 = new Map() // Update Recovery id
const rlmap19 = new Map() // Update Recovery id
// Recovery Tab Rate Limiting
const rlmap16 = new Map() // Recover clipboard
const rlmap17 = new Map() // Recover clipboard

const temporarySaltVal = crypto.randomBytes(16)

// Storing the IP Addresses directly in the server's memory is not safe. So we will take HMAC SHA-256 of them using the IP Address and the temporarySaltVal
function hashIPAddresses(ipAddress){
  try{
    let hmacObj = crypto.createHmac('sha-256',temporarySaltVal)
    hmacObj.update(ipAddress)
    let hexString = hmacObj.digest('hex')
    return hexString
  }
  catch(err){
    return "unknown"
  }
}
// Global Timer: Remove the expired IP addresses once every window is crossed
// Use setInterval() for this function to happen every interval of time

// Cleaning the create end point timers
setInterval(() => {
  const dateNow = Date.now();
  for (const [k, v] of rlmap1.entries()) {
    // We can't we do like Map[0] or Map[key] because Map() doesn't support it
    // This is the for each loop type
    if (dateNow >= v.createdAt + Number(process.env.INTERVAL_WRITE_1)) {
      // Use the delete() function to delete that value
      rlmap1.delete(k)
    }
  }
}, Number(process.env.INTERVAL_WRITE_1))

setInterval(() => {
  const dateNow = Date.now();
  for (const [k, v] of rlmap2.entries()) {
    // We can't we do like Map[0] or Map[key] because Map() doesn't support it
    // This is the for each loop type
    if (dateNow >= v.createdAt + Number(process.env.INTERVAL_WRITE_2)) {
      // Use the delete() function to delete that value
      rlmap2.delete(k)
    }
  }
}, Number(process.env.INTERVAL_WRITE_2))

// Cleaning the feedback end point timers
setInterval(() => {
  const dateNow = Date.now();
  for (const [k, v] of rlmap3.entries()) {
    // We can't we do like Map[0] or Map[key] because Map() doesn't support it
    // This is the for each loop type
    if (dateNow >= v.createdAt + Number(process.env.INTERVAL_WRITE_1)) {
      // Use the delete() function to delete that value
      rlmap3.delete(k)
    }
  }
}, Number(process.env.INTERVAL_WRITE_1))

setInterval(() => {
  const dateNow = Date.now();
  for (const [k, v] of rlmap4.entries()) {
    // We can't we do like Map[0] or Map[key] because Map() doesn't support it
    // This is the for each loop type
    if (dateNow >= v.createdAt + Number(process.env.INTERVAL_WRITE_2)) {
      // Use the delete() function to delete that value
      rlmap4.delete(k)
    }
  }
}, Number(process.env.INTERVAL_WRITE_2))

// Cleaning the Update end point timers
setInterval(() => {
  const dateNow = Date.now();
  for (const [k, v] of rlmap5.entries()) {
    // We can't we do like Map[0] or Map[key] because Map() doesn't support it
    // This is the for each loop type
    if (dateNow >= v.createdAt + Number(process.env.INTERVAL_WRITE_1)) {
      // Use the delete() function to delete that value
      rlmap5.delete(k)
    }
  }
}, Number(process.env.INTERVAL_WRITE_1))

setInterval(() => {
  const dateNow = Date.now();
  for (const [k, v] of rlmap6.entries()) {
    // We can't we do like Map[0] or Map[key] because Map() doesn't support it
    // This is the for each loop type
    if (dateNow >= v.createdAt + Number(process.env.INTERVAL_WRITE_2)) {
      // Use the delete() function to delete that value
      rlmap6.delete(k)
    }
  }
}, Number(process.env.INTERVAL_WRITE_2))

// Cleaning the Read operation timers
setInterval(() => {
  const dateNow = Date.now();
  for (const [k, v] of rlmap7.entries()) {
    // We can't we do like Map[0] or Map[key] because Map() doesn't support it
    // This is the for each loop type
    if (dateNow >= v.createdAt + Number(process.env.INTERVAL_READ)) {
      // Use the delete() function to delete that value
      rlmap7.delete(k)
    }
  }
}, Number(process.env.INTERVAL_READ))

// Cleaning the Delete / Revoke Operation Timers
setInterval(() => {
  const dateNow = Date.now();
  for (const [k, v] of rlmap8.entries()) {
    // We can't we do like Map[0] or Map[key] because Map() doesn't support it
    // This is the for each loop type
    if (dateNow >= v.createdAt + Number(process.env.INTERVAL_READ)) {
      // Use the delete() function to delete that value
      rlmap8.delete(k)
    }
  }
}, Number(process.env.INTERVAL_READ))

// Cleaning the Owner operation Timers
setInterval(() => {
  const dateNow = Date.now();
  for (const [k, v] of rlmap9.entries()) {
    // We can't we do like Map[0] or Map[key] because Map() doesn't support it
    // This is the for each loop type
    if (dateNow >= v.createdAt + Number(process.env.INTERVAL_READ)) {
      // Use the delete() function to delete that value
      rlmap9.delete(k)
    }
  }
}, Number(process.env.INTERVAL_READ))


// Clearing the revoke id updation timers
setInterval(() => {
  const dateNow = Date.now();
  for (const [k, v] of rlmap10.entries()) {
    // We can't we do like Map[0] or Map[key] because Map() doesn't support it
    // This is the for each loop type
    if (dateNow >= v.createdAt + Number(process.env.INTERVAL_WRITE_1)) {
      // Use the delete() function to delete that value
      rlmap10.delete(k)
    }
  }
}, Number(process.env.INTERVAL_WRITE_1))

setInterval(() => {
  const dateNow = Date.now();
  for (const [k, v] of rlmap11.entries()) {
    // We can't we do like Map[0] or Map[key] because Map() doesn't support it
    // This is the for each loop type
    if (dateNow >= v.createdAt + Number(process.env.INTERVAL_WRITE_2)) {
      // Use the delete() function to delete that value
      rlmap11.delete(k)
    }
  }
}, Number(process.env.INTERVAL_WRITE_2))

// Clearing the owner id updation timers
setInterval(() => {
  const dateNow = Date.now();
  for (const [k, v] of rlmap12.entries()) {
    // We can't we do like Map[0] or Map[key] because Map() doesn't support it
    // This is the for each loop type
    if (dateNow >= v.createdAt + Number(process.env.INTERVAL_WRITE_1)) {
      // Use the delete() function to delete that value
      rlmap12.delete(k)
    }
  }
}, Number(process.env.INTERVAL_WRITE_1))

setInterval(() => {
  const dateNow = Date.now();
  for (const [k, v] of rlmap13.entries()) {
    // We can't we do like Map[0] or Map[key] because Map() doesn't support it
    // This is the for each loop type
    if (dateNow >= v.createdAt + Number(process.env.INTERVAL_WRITE_2)) {
      // Use the delete() function to delete that value
      rlmap13.delete(k)
    }
  }
}, Number(process.env.INTERVAL_WRITE_2))

// Clearing the update id updation timers
setInterval(() => {
  const dateNow = Date.now();
  for (const [k, v] of rlmap14.entries()) {
    // We can't we do like Map[0] or Map[key] because Map() doesn't support it
    // This is the for each loop type
    if (dateNow >= v.createdAt + Number(process.env.INTERVAL_WRITE_1)) {
      // Use the delete() function to delete that value
      rlmap14.delete(k)
    }
  }
}, Number(process.env.INTERVAL_WRITE_1))

setInterval(() => {
  const dateNow = Date.now();
  for (const [k, v] of rlmap15.entries()) {
    // We can't we do like Map[0] or Map[key] because Map() doesn't support it
    // This is the for each loop type
    if (dateNow >= v.createdAt + Number(process.env.INTERVAL_WRITE_2)) {
      // Use the delete() function to delete that value
      rlmap15.delete(k)
    }
  }
}, Number(process.env.INTERVAL_WRITE_2))

// Clearing the recovery section timers
setInterval(() => {
  const dateNow = Date.now();
  for (const [k, v] of rlmap16.entries()) {
    // We can't we do like Map[0] or Map[key] because Map() doesn't support it
    // This is the for each loop type
    if (dateNow >= v.createdAt + Number(process.env.INTERVAL_WRITE_1)) {
      // Use the delete() function to delete that value
      rlmap16.delete(k)
    }
  }
}, Number(process.env.INTERVAL_WRITE_1))

setInterval(() => {
  const dateNow = Date.now();
  for (const [k, v] of rlmap17.entries()) {
    // We can't we do like Map[0] or Map[key] because Map() doesn't support it
    // This is the for each loop type
    if (dateNow >= v.createdAt + Number(process.env.INTERVAL_WRITE_2)) {
      // Use the delete() function to delete that value
      rlmap17.delete(k)
    }
  }
}, Number(process.env.INTERVAL_WRITE_2))

// Clearing the recovery id updation timers
setInterval(() => {
  const dateNow = Date.now();
  for (const [k, v] of rlmap18.entries()) {
    // We can't we do like Map[0] or Map[key] because Map() doesn't support it
    // This is the for each loop type
    if (dateNow >= v.createdAt + Number(process.env.INTERVAL_WRITE_1)) {
      // Use the delete() function to delete that value
      rlmap18.delete(k)
    }
  }
}, Number(process.env.INTERVAL_WRITE_1))

setInterval(() => {
  const dateNow = Date.now();
  for (const [k, v] of rlmap19.entries()) {
    // We can't we do like Map[0] or Map[key] because Map() doesn't support it
    // This is the for each loop type
    if (dateNow >= v.createdAt + Number(process.env.INTERVAL_WRITE_2)) {
      // Use the delete() function to delete that value
      rlmap19.delete(k)
    }
  }
}, Number(process.env.INTERVAL_WRITE_2))


// Rate limiting for the Create end point
function rateLimiter1(req) {
  try {
    const dateNow = Date.now()
    // Task 1: Fetch the IP Address
    // Fetching in the deployment platform
    const ipAddress = hashIPAddresses(req.headers[process.env.TAG] || req.socket.remoteAddress)

    // Let's store the count as a parameter count and time of creation as a parameter createdAt

    // Task 2: Check for the record if found, If yes then add 1 to the count if not then set the record with count 1 also if the record existed but window has passed then also then also set the count to 1
    // Return a boolean value to decide whether can we insert or not

    // Let's print the Map and see what are we getting

    // Assume that false --> allowed and true --> blocked

    const rec = rlmap1.get(ipAddress)
    if (!rec || dateNow >= rec.createdAt + Number(process.env.INTERVAL_WRITE_1)) {
      rlmap1.set(ipAddress, { count: 1, createdAt: dateNow })
      return false
    }
    if (rec.count >= Number(process.env.MAX_REQUESTS_WRITE_1)) {
      return true
    }
    rec.count += 1;
    return false
  }
  catch (err) {
    return true
  }
}

function rateLimiter2(req) {
  try {
    const dateNow = Date.now()
    // Task 1: Fetch the IP Address
    // Fetching in the deployment platform
    const ipAddress = hashIPAddresses(req.headers[process.env.TAG] || req.socket.remoteAddress)
    

    // Let's store the count as a parameter count and time of creation as a parameter createdAt



    // Task 2: Check for the record if found, If yes then add 1 to the count if not then set the record with count 1 also if the record existed but window has passed then also then also set the count to 1
    // Return a boolean value to decide whether can we insert or not

    // Let's print the Map and see what are we getting

    // Assume that false --> allowed and true --> blocked
    

    const rec = rlmap2.get(ipAddress)
    if (!rec || dateNow >= rec.createdAt + Number(process.env.INTERVAL_WRITE_2)) {
      rlmap2.set(ipAddress, { count: 1, createdAt: dateNow })
      return false
    }
    if (rec.count >= Number(process.env.MAX_REQUESTS_WRITE_2)) {
      return true
    }
    rec.count += 1;
    return false
  }
  catch (err) {
    return true
  }
}

// Rate limiting at the feedback end point
function rateLimiter3(req) {
  try {
    const dateNow = Date.now()
    // Task 1: Fetch the IP Address
    // Fetching in the deployment platform
    const ipAddress = hashIPAddresses(req.headers[process.env.TAG] || req.socket.remoteAddress)
    

    // Let's store the count as a parameter count and time of creation as a parameter createdAt



    // Task 2: Check for the record if found, If yes then add 1 to the count if not then set the record with count 1 also if the record existed but window has passed then also then also set the count to 1
    // Return a boolean value to decide whether can we insert or not

    // Let's print the Map and see what are we getting

    // Assume that false --> allowed and true --> blocked
    

    const rec = rlmap3.get(ipAddress)
    if (!rec || dateNow >= rec.createdAt + Number(process.env.INTERVAL_WRITE_1)) {
      rlmap3.set(ipAddress, { count: 1, createdAt: dateNow })
      return false
    }
    if (rec.count >= Number(process.env.MAX_REQUESTS_WRITE_1)) {
      return true
    }
    rec.count += 1;
    return false
  }
  catch (err) {
    return true
  }
}

function rateLimiter4(req) {
  try {
    const dateNow = Date.now()
    // Task 1: Fetch the IP Address
    // Fetching in the deployment platform
    const ipAddress = hashIPAddresses(req.headers[process.env.TAG] || req.socket.remoteAddress)
    

    // Let's store the count as a parameter count and time of creation as a parameter createdAt



    // Task 2: Check for the record if found, If yes then add 1 to the count if not then set the record with count 1 also if the record existed but window has passed then also then also set the count to 1
    // Return a boolean value to decide whether can we insert or not

    // Let's print the Map and see what are we getting

    // Assume that false --> allowed and true --> blocked
    

    const rec = rlmap4.get(ipAddress)
    if (!rec || dateNow >= rec.createdAt + Number(process.env.INTERVAL_WRITE_2)) {
      rlmap4.set(ipAddress, { count: 1, createdAt: dateNow })
      return false
    }
    if (rec.count >= Number(process.env.MAX_REQUESTS_WRITE_2)) {
      return true
    }
    rec.count += 1;
    return false
  }
  catch (err) {
    return true
  }
}

// Rate limiting at the feedback end point
function rateLimiter5(req) {
  try {
    const dateNow = Date.now()
    // Task 1: Fetch the IP Address
    // Fetching in the deployment platform
    const ipAddress = hashIPAddresses(req.headers[process.env.TAG] || req.socket.remoteAddress)
    

    // Let's store the count as a parameter count and time of creation as a parameter createdAt



    // Task 2: Check for the record if found, If yes then add 1 to the count if not then set the record with count 1 also if the record existed but window has passed then also then also set the count to 1
    // Return a boolean value to decide whether can we insert or not

    // Let's print the Map and see what are we getting

    // Assume that false --> allowed and true --> blocked
    

    const rec = rlmap5.get(ipAddress)
    if (!rec || dateNow >= rec.createdAt + Number(process.env.INTERVAL_WRITE_1)) {
      rlmap5.set(ipAddress, { count: 1, createdAt: dateNow })
      return false
    }
    if (rec.count >= Number(process.env.MAX_REQUESTS_WRITE_1)) {
      return true
    }
    rec.count += 1;
    return false
  }
  catch (err) {
    return true
  }
}

function rateLimiter6(req) {
  try {
    const dateNow = Date.now()
    // Task 1: Fetch the IP Address
    // Fetching in the deployment platform
    const ipAddress = hashIPAddresses(req.headers[process.env.TAG] || req.socket.remoteAddress)
    

    // Let's store the count as a parameter count and time of creation as a parameter createdAt



    // Task 2: Check for the record if found, If yes then add 1 to the count if not then set the record with count 1 also if the record existed but window has passed then also then also set the count to 1
    // Return a boolean value to decide whether can we insert or not

    // Let's print the Map and see what are we getting

    // Assume that false --> allowed and true --> blocked
    

    const rec = rlmap6.get(ipAddress)
    if (!rec || dateNow >= rec.createdAt + Number(process.env.INTERVAL_WRITE_2)) {
      rlmap6.set(ipAddress, { count: 1, createdAt: dateNow })
      return false
    }
    if (rec.count >= Number(process.env.MAX_REQUESTS_WRITE_2)) {
      return true
    }
    rec.count += 1;
    return false
  }
  catch (err) {
    return true
  }
}

// Rate limiting for the Read end point
function rateLimiter7(req) {
  try {
    const dateNow = Date.now()
    // Task 1: Fetch the IP Address
    // Fetching in the deployment platform
    const ipAddress = hashIPAddresses(req.headers[process.env.TAG] || req.socket.remoteAddress)
    

    // Let's store the count as a parameter count and time of creation as a parameter createdAt



    // Task 2: Check for the record if found, If yes then add 1 to the count if not then set the record with count 1 also if the record existed but window has passed then also then also set the count to 1
    // Return a boolean value to decide whether can we insert or not

    // Let's print the Map and see what are we getting

    // Assume that false --> allowed and true --> blocked

    const rec = rlmap7.get(ipAddress)
    if (!rec || dateNow >= rec.createdAt + Number(process.env.INTERVAL_READ)) {
      rlmap7.set(ipAddress, { count: 1, createdAt: dateNow })
      return false
    }
    if (rec.count >= Number(process.env.MAX_REQUESTS_READ)) {
      return true
    }
    rec.count += 1;
    return false
  }
  catch (err) {
    return true
  }
}
// Rate limiting for the Delete / Revoke end point
function rateLimiter8(req) {
  try {
    const dateNow = Date.now()
    // Task 1: Fetch the IP Address
    // Fetching in the deployment platform
    const ipAddress = hashIPAddresses(req.headers[process.env.TAG] || req.socket.remoteAddress)
    

    // Let's store the count as a parameter count and time of creation as a parameter createdAt



    // Task 2: Check for the record if found, If yes then add 1 to the count if not then set the record with count 1 also if the record existed but window has passed then also then also set the count to 1
    // Return a boolean value to decide whether can we insert or not

    // Let's print the Map and see what are we getting

    // Assume that false --> allowed and true --> blocked

    const rec = rlmap8.get(ipAddress)
    if (!rec || dateNow >= rec.createdAt + Number(process.env.INTERVAL_READ)) {
      rlmap8.set(ipAddress, { count: 1, createdAt: dateNow })
      return false
    }
    if (rec.count >= Number(process.env.MAX_REQUESTS_READ)) {
      return true
    }
    rec.count += 1;
    return false
  }
  catch (err) {
    return true
  }
}
// Rate limiting for the Owner end point
function rateLimiter9(req) {
  try {
    const dateNow = Date.now()
    // Task 1: Fetch the IP Address
    // Fetching in the deployment platform
    const ipAddress = hashIPAddresses(req.headers[process.env.TAG] || req.socket.remoteAddress)
    

    // Let's store the count as a parameter count and time of creation as a parameter createdAt



    // Task 2: Check for the record if found, If yes then add 1 to the count if not then set the record with count 1 also if the record existed but window has passed then also then also set the count to 1
    // Return a boolean value to decide whether can we insert or not

    // Let's print the Map and see what are we getting

    // Assume that false --> allowed and true --> blocked

    const rec = rlmap9.get(ipAddress)
    if (!rec || dateNow >= rec.createdAt + Number(process.env.INTERVAL_READ)) {
      rlmap9.set(ipAddress, { count: 1, createdAt: dateNow })
      return false
    }
    if (rec.count >= Number(process.env.MAX_REQUESTS_READ)) {
      return true
    }
    rec.count += 1;
    return false
  }
  catch (err) {
    return true
  }
}
// ----------------- Rate Limiting for Admin Tab ----------------------- //
// Rate limiting for the Update Revoke id end point
function rateLimiter10(req) {
  try {
    const dateNow = Date.now()
    // Task 1: Fetch the IP Address
    // Fetching in the deployment platform
    const ipAddress = hashIPAddresses(req.headers[process.env.TAG] || req.socket.remoteAddress)

    // Let's store the count as a parameter count and time of creation as a parameter createdAt

    // Task 2: Check for the record if found, If yes then add 1 to the count if not then set the record with count 1 also if the record existed but window has passed then also then also set the count to 1
    // Return a boolean value to decide whether can we insert or not

    // Let's print the Map and see what are we getting

    // Assume that false --> allowed and true --> blocked

    const rec = rlmap10.get(ipAddress)
    if (!rec || dateNow >= rec.createdAt + Number(process.env.INTERVAL_WRITE_1)) {
      rlmap10.set(ipAddress, { count: 1, createdAt: dateNow })
      return false
    }
    if (rec.count >= Number(process.env.MAX_REQUESTS_WRITE_1)) {
      return true
    }
    rec.count += 1;
    return false
  }
  catch (err) {
    return true
  }
}

function rateLimiter11(req) {
  try {
    const dateNow = Date.now()
    // Task 1: Fetch the IP Address
    // Fetching in the deployment platform
    const ipAddress = hashIPAddresses(req.headers[process.env.TAG] || req.socket.remoteAddress)
    

    // Let's store the count as a parameter count and time of creation as a parameter createdAt



    // Task 2: Check for the record if found, If yes then add 1 to the count if not then set the record with count 1 also if the record existed but window has passed then also then also set the count to 1
    // Return a boolean value to decide whether can we insert or not

    // Let's print the Map and see what are we getting

    // Assume that false --> allowed and true --> blocked
    

    const rec = rlmap11.get(ipAddress)
    if (!rec || dateNow >= rec.createdAt + Number(process.env.INTERVAL_WRITE_2)) {
      rlmap11.set(ipAddress, { count: 1, createdAt: dateNow })
      return false
    }
    if (rec.count >= Number(process.env.MAX_REQUESTS_WRITE_2)) {
      return true
    }
    rec.count += 1;
    return false
  }
  catch (err) {
    return true
  }
}

// Rate limiting for the Update Owner id end point
function rateLimiter12(req) {
  try {
    const dateNow = Date.now()
    // Task 1: Fetch the IP Address
    // Fetching in the deployment platform
    const ipAddress = hashIPAddresses(req.headers[process.env.TAG] || req.socket.remoteAddress)

    // Let's store the count as a parameter count and time of creation as a parameter createdAt

    // Task 2: Check for the record if found, If yes then add 1 to the count if not then set the record with count 1 also if the record existed but window has passed then also then also set the count to 1
    // Return a boolean value to decide whether can we insert or not

    // Let's print the Map and see what are we getting

    // Assume that false --> allowed and true --> blocked

    const rec = rlmap12.get(ipAddress)
    if (!rec || dateNow >= rec.createdAt + Number(process.env.INTERVAL_WRITE_1)) {
      rlmap12.set(ipAddress, { count: 1, createdAt: dateNow })
      return false
    }
    if (rec.count >= Number(process.env.MAX_REQUESTS_WRITE_1)) {
      return true
    }
    rec.count += 1;
    return false
  }
  catch (err) {
    return true
  }
}

function rateLimiter13(req) {
  try {
    const dateNow = Date.now()
    // Task 1: Fetch the IP Address
    // Fetching in the deployment platform
    const ipAddress = hashIPAddresses(req.headers[process.env.TAG] || req.socket.remoteAddress)
    

    // Let's store the count as a parameter count and time of creation as a parameter createdAt



    // Task 2: Check for the record if found, If yes then add 1 to the count if not then set the record with count 1 also if the record existed but window has passed then also then also set the count to 1
    // Return a boolean value to decide whether can we insert or not

    // Let's print the Map and see what are we getting

    // Assume that false --> allowed and true --> blocked
    

    const rec = rlmap13.get(ipAddress)
    if (!rec || dateNow >= rec.createdAt + Number(process.env.INTERVAL_WRITE_2)) {
      rlmap13.set(ipAddress, { count: 1, createdAt: dateNow })
      return false
    }
    if (rec.count >= Number(process.env.MAX_REQUESTS_WRITE_2)) {
      return true
    }
    rec.count += 1;
    return false
  }
  catch (err) {
    return true
  }
}
// Rate limiting for the Update update id end point
function rateLimiter14(req) {
  try {
    const dateNow = Date.now()
    // Task 1: Fetch the IP Address
    // Fetching in the deployment platform
    const ipAddress = hashIPAddresses(req.headers[process.env.TAG] || req.socket.remoteAddress)

    // Let's store the count as a parameter count and time of creation as a parameter createdAt

    // Task 2: Check for the record if found, If yes then add 1 to the count if not then set the record with count 1 also if the record existed but window has passed then also then also set the count to 1
    // Return a boolean value to decide whether can we insert or not

    // Let's print the Map and see what are we getting

    // Assume that false --> allowed and true --> blocked

    const rec = rlmap14.get(ipAddress)
    if (!rec || dateNow >= rec.createdAt + Number(process.env.INTERVAL_WRITE_1)) {
      rlmap14.set(ipAddress, { count: 1, createdAt: dateNow })
      return false
    }
    if (rec.count >= Number(process.env.MAX_REQUESTS_WRITE_1)) {
      return true
    }
    rec.count += 1;
    return false
  }
  catch (err) {
    return true
  }
}

function rateLimiter15(req) {
  try {
    const dateNow = Date.now()
    // Task 1: Fetch the IP Address
    // Fetching in the deployment platform
    const ipAddress = hashIPAddresses(req.headers[process.env.TAG] || req.socket.remoteAddress)
    

    // Let's store the count as a parameter count and time of creation as a parameter createdAt



    // Task 2: Check for the record if found, If yes then add 1 to the count if not then set the record with count 1 also if the record existed but window has passed then also then also set the count to 1
    // Return a boolean value to decide whether can we insert or not

    // Let's print the Map and see what are we getting

    // Assume that false --> allowed and true --> blocked
    

    const rec = rlmap15.get(ipAddress)
    if (!rec || dateNow >= rec.createdAt + Number(process.env.INTERVAL_WRITE_2)) {
      rlmap15.set(ipAddress, { count: 1, createdAt: dateNow })
      return false
    }
    if (rec.count >= Number(process.env.MAX_REQUESTS_WRITE_2)) {
      return true
    }
    rec.count += 1;
    return false
  }
  catch (err) {
    return true
  }
}

// ---------------- Rate Limiting for the Recovery tab end point ---------------------------------- //
// Rate limiting for the Create end point
function rateLimiter16(req) {
  try {
    const dateNow = Date.now()
    // Task 1: Fetch the IP Address
    // Fetching in the deployment platform
    const ipAddress = hashIPAddresses(req.headers[process.env.TAG] || req.socket.remoteAddress)

    // Let's store the count as a parameter count and time of creation as a parameter createdAt

    // Task 2: Check for the record if found, If yes then add 1 to the count if not then set the record with count 1 also if the record existed but window has passed then also then also set the count to 1
    // Return a boolean value to decide whether can we insert or not

    // Let's print the Map and see what are we getting

    // Assume that false --> allowed and true --> blocked

    const rec = rlmap16.get(ipAddress)
    if (!rec || dateNow >= rec.createdAt + Number(process.env.INTERVAL_WRITE_1)) {
      rlmap16.set(ipAddress, { count: 1, createdAt: dateNow })
      return false
    }
    if (rec.count >= Number(process.env.MAX_REQUESTS_WRITE_1)) {
      return true
    }
    rec.count += 1;
    return false
  }
  catch (err) {
    return true
  }
}

function rateLimiter17(req) {
  try {
    const dateNow = Date.now()
    // Task 1: Fetch the IP Address
    // Fetching in the deployment platform
    const ipAddress = hashIPAddresses(req.headers[process.env.TAG] || req.socket.remoteAddress)
    

    // Let's store the count as a parameter count and time of creation as a parameter createdAt



    // Task 2: Check for the record if found, If yes then add 1 to the count if not then set the record with count 1 also if the record existed but window has passed then also then also set the count to 1
    // Return a boolean value to decide whether can we insert or not

    // Let's print the Map and see what are we getting

    // Assume that false --> allowed and true --> blocked
    

    const rec = rlmap17.get(ipAddress)
    if (!rec || dateNow >= rec.createdAt + Number(process.env.INTERVAL_WRITE_2)) {
      rlmap17.set(ipAddress, { count: 1, createdAt: dateNow })
      return false
    }
    if (rec.count >= Number(process.env.MAX_REQUESTS_WRITE_2)) {
      return true
    }
    rec.count += 1;
    return false
  }
  catch (err) {
    return true
  }
}

// Rate limiting for the Recovery ID updation in Admin Tab
function rateLimiter18(req) {
  try {
    const dateNow = Date.now()
    // Task 1: Fetch the IP Address
    // Fetching in the deployment platform
    const ipAddress = hashIPAddresses(req.headers[process.env.TAG] || req.socket.remoteAddress)

    // Let's store the count as a parameter count and time of creation as a parameter createdAt

    // Task 2: Check for the record if found, If yes then add 1 to the count if not then set the record with count 1 also if the record existed but window has passed then also then also set the count to 1
    // Return a boolean value to decide whether can we insert or not

    // Let's print the Map and see what are we getting

    // Assume that false --> allowed and true --> blocked

    const rec = rlmap18.get(ipAddress)
    if (!rec || dateNow >= rec.createdAt + Number(process.env.INTERVAL_WRITE_1)) {
      rlmap18.set(ipAddress, { count: 1, createdAt: dateNow })
      return false
    }
    if (rec.count >= Number(process.env.MAX_REQUESTS_WRITE_1)) {
      return true
    }
    rec.count += 1;
    return false
  }
  catch (err) {
    return true
  }
}

function rateLimiter19(req) {
  try {
    const dateNow = Date.now()
    // Task 1: Fetch the IP Address
    // Fetching in the deployment platform
    const ipAddress = hashIPAddresses(req.headers[process.env.TAG] || req.socket.remoteAddress)
    

    // Let's store the count as a parameter count and time of creation as a parameter createdAt



    // Task 2: Check for the record if found, If yes then add 1 to the count if not then set the record with count 1 also if the record existed but window has passed then also then also set the count to 1
    // Return a boolean value to decide whether can we insert or not

    // Let's print the Map and see what are we getting

    // Assume that false --> allowed and true --> blocked
    

    const rec = rlmap19.get(ipAddress)
    if (!rec || dateNow >= rec.createdAt + Number(process.env.INTERVAL_WRITE_2)) {
      rlmap19.set(ipAddress, { count: 1, createdAt: dateNow })
      return false
    }
    if (rec.count >= Number(process.env.MAX_REQUESTS_WRITE_2)) {
      return true
    }
    rec.count += 1;
    return false
  }
  catch (err) {
    return true
  }
}
// ----------------------------------------- Main Functions Statrts ------------------------------------ //
/* Logic to generate the 12 - digit random number:

Formula: Math.floor(crypto.randomInt(10^11, 10^12))
Logic: If the value generated is not in the db its fine otherwise regenerate it 
*/
async function randomFn() {
  const sb2 = MongoClient.db("Clipboard")
  const cb2 = sb2.collection("clipboard")
  let data = await cb2.find().toArray()
  let rl = data.map((item) => {
    Number(item.clipBoardID)
  })

  let cond = true
  let val;
  while (cond) {
    val = Math.floor(crypto.randomInt(100000000000,1000000000000))
    if (rl.includes(val)) { // Check whether value exists there
      cond = true
    }
    else {
      cond = false
    }
  }
  return val
}
/* Next Logic: Protection Logic 
    1. Message must be encrypted
    2. Password must be hashed
*/

// Get 12 digit random integer
function random12DigitInt() {
  let val = Math.floor(crypto.randomInt(100000000000,1000000000000))
  return val
}
// Password hashing
async function pwdHashing(password) {
  const hashval = await bcrypt.hash(password, Number(process.env.BUFFER_SALT_ROUNDS))
  return hashval
}

// Message encryption
/* Logic: 
    Step - 1: Have 5 keys in the .env file and pick the random AES key
    Step - 2: Create a random iv key
    Step - 3: Call the createCipheriv() fn to create an encryption tool
    Step - 4: Use the update() fn to do the encryption
    Step - 5: Call the cipher.final() to call the final bytes
    Step - 6: Get the authTag and then return the message and the authTag
*/
function randomIndex() {
  return Math.floor(crypto.randomInt(1,parseInt(process.env.NO_OF_AES_KEYS, 10)+1)) // Convert string to integer: parseInt(string, base)
}
function generateIV() {
  return crypto.randomBytes(12);
}
function msgEncryption(message, randomIndex, ivBuffer) {
  let myKey = Buffer.from(process.env[`AES_KEY_${randomIndex}`], 'hex')
  const cipher = crypto.createCipheriv('aes-256-gcm', myKey, ivBuffer)
  let encryptedMsg = cipher.update(message, 'utf8', 'hex')
  encryptedMsg += cipher.final('hex')
  const authTag = cipher.getAuthTag()
  return {
    message: encryptedMsg,
    authTag: authTag.toString('hex')
  }
}
function hashFunction(id){
  try{
    let hmacObj = crypto.createHmac('sha-256',process.env.HMAC_SHA_256_KEY)
    hmacObj.update(String(id))
    let hexString = hmacObj.digest('hex')
    return hexString
  }
  catch(err){
    return "unknown"
  }
}
// Main component: Connect to DB and do all the operations
async function connectDB() {
  try {
    await MongoClient.connect()

    const db = MongoClient.db("Feedback")
    const fb = db.collection("feedback")
    const sb = MongoClient.db("Clipboard")
    const cb = sb.collection("clipboard")
    /*Collect the following usage analytics such as:
        1. Number of clipboards generated
        2. Number of reads done
        3. Number of updates done
        4. Number of clipboards deleted based on read count
        5. Number of clipboards deleted based on wrong password count
        6. Number of manual deletions done*/
    const adb = MongoClient.db("Analytics")
    const ab = adb.collection("analytics")
    // setting up the TTL index and the index based on clipboard ID
    await cb.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
    await cb.createIndex({ clipBoardID: 1 }, { unique: true })
    http.createServer((req, res) => {

      // Basic routing to load all the HTML, CSS and the JS pages
      // Using ReadStream to increase the speed of the operations.
      const url = req.url
      const method = req.method

      if (url === '/') {
        res.statusCode = 301 // Redirection to welcome page
        res.setHeader('Location', '/welcome')
        res.end()
        return
      }
      else if (url === '/welcome') {
        res.writeHead(200, { "content-type": 'text/html' })
        fs.createReadStream('./welcome.html').pipe(res)
      }
      else if (url === '/home') {
        res.writeHead(200, { "content-type": 'text/html' })
        fs.createReadStream('./index.html').pipe(res)
      }
      else if (url === '/style.css') {
        res.writeHead(200, { 'content-type': 'text/css' })
        fs.createReadStream('./style.css').pipe(res)
      }
      else if (url === '/script.js') {
        res.writeHead(200, { 'content-type': 'application/javascript' })
        fs.createReadStream('./script.js').pipe(res)
      }
      else if (url === '/help') {
        res.writeHead(200, { 'content-type': 'text/html' })
        fs.createReadStream('./help.html').pipe(res)
      }
      else if (url === '/feedback') {
        res.writeHead(200, { 'content-type': 'text/html' })
        fs.createReadStream('./feedback.html').pipe(res)
      }
      else if (method === 'POST' && url === '/sendFeedback') {
        try {
          let body = ""
          req.on('data', (chunk) => {
            body += chunk
          })
          req.on('end', async () => {
            try {
              const data = querystring.parse(body)
              // Backend length verification for feedback
              if (data.feedback.length > 1000) {
                res.writeHead(413, { "Content-Type": "text/plain" })
                res.end()
                return
              }
              else if (data.feedback.trim().length <= 0) {
                res.writeHead(400, { "Content-Type": "text/plain" })
                res.end()
                return
              }
              else {
                // Apply Rate Limiting Here
                if (rateLimiter3(req) || rateLimiter4(req)) {
                  res.writeHead(429, { "Content-Type": "text/plain" })
                  res.end()
                  return
                }
                await fb.insertOne({
                  feedback: data.feedback
                })
                res.writeHead(200, { "Content-Type": "text/plain" })
                res.end()
                return
              }
            }
            catch (err) {
              res.writeHead(500, { 'content-type': 'text/plain' })
              res.end()
              return
            }
          })
        }
        catch (err) {
          res.writeHead(500, { 'content-type': 'text/plain' })
          res.end()
          return
        }
      }
      // Sender Section
      else if (method === 'POST' && url === "/sendClipboard") {
        try {
          let body = ""
          req.on('data', (chunk) => {
            body += chunk
          })
          req.on('end', async () => {
            try {
              let data = querystring.parse(body)
              // Backend length and TTL Verification for sender's side
              if (data.Content.length > 2500 || data.password.length > 64) {
                res.writeHead(413, { "Content-Type": "text/plain" })
                res.end()
                return
              }
              else if (data.Content.length < 0 || data.Content.trim().length === 0 || data.password.length <= 0 ||
                Number(data.expireSeconds) > 86399 || Number(data.expireSeconds) < 0) {
                res.writeHead(400, { "Content-Type": "text/plain" })
                res.end()
                return
              }
              else if (Number(data.maxReadCount) > 2049 || Number(data.maxReadCount) < 0 ||
                Number(data.maxWrongPwdCount) > 100 || Number(data.maxWrongPwdCount) < 0 || Number(data.maxUpdateLimit) > 2049 ||
                Number(data.maxUpdateLimit) < 0) {
                res.writeHead(400, { "Content-Type": "text/plain" })
                res.end()
                return
              }
              else if (Number(data.maxUpdateLimit) > Number(data.maxReadCount) && Number(data.maxReadCount) > 0) {
                res.writeHead(400, { "Content-Type": "text/plain" })
                res.end()
                return
              }
              else {
                // Apply Rate Limiting concept here
                if (rateLimiter1(req) || rateLimiter2(req)) {
                  // 429 status code --> Too Many Requests
                  res.writeHead(429, { "Content-Type": "text/plain" })
                  res.end()
                  return
                }
                let retries = 0
                let cond = true
                while (cond) {
                  try {
                    let clipID = String(await randomFn())
                    let pwdHashed = String(await pwdHashing(data.password))
                    let rIndex = String(randomIndex())
                    let iv = generateIV()
                    let ivstr = iv.toString('hex')
                    let encryptedObj = msgEncryption(data.Content, rIndex, iv)
                    let encryptedMsg = encryptedObj.message
                    let authTag = encryptedObj.authTag
                    let revokeID = Number(random12DigitInt())
                    let ownerID = Number(random12DigitInt())
                    let updateID = Number(random12DigitInt())
                    let adminID = Number(random12DigitInt())
                    let recoveryID = Number(random12DigitInt())
                    let recoveryIDHash = hashFunction(recoveryID)
                    await cb.insertOne({
                      clipBoardID: Number(clipID),
                      message: encryptedMsg,
                      authTag: authTag,
                      readCount: 0,
                      maxReadCount: Number(data.maxReadCount),
                      wrongPwdCount: 0,
                      maxWrongPwdCount: Number(data.maxWrongPwdCount),
                      updateCount: 0,
                      maxUpdateLimit: Number(data.maxUpdateLimit),
                      expireSeconds: Math.max(30, Number(data.expireSeconds)),
                      expiresAt: new Date(Date.now() + Math.max(30, Number(data.expireSeconds)) * 1000),
                      password: String(pwdHashed),
                      keyIndex: Number(rIndex),
                      iv: ivstr,
                      revokeID: revokeID,
                      ownerID: ownerID,
                      updateID: updateID,
                      adminID: adminID,
                      recoveryID: recoveryIDHash
                    })
                    // Analytics of number of clipboards generated is collected
                    await ab.updateOne({ param: "clipboardsGeneratedCount" }, { $inc: { count: 1 } }, { upsert: true })
                    cond = false
                    res.writeHead(200, { "Content-Type": "text/plain" })
                    res.end(String(clipID) + " " + String(revokeID) + " " + String(ownerID) + " " + String(updateID) + " " + String(adminID) + " " + String(recoveryID))
                    return
                  }
                  catch (err) {
                    if (err.code === 11000) { // Error code if unique condition not satisfied
                      retries++;
                      if(retries >= process.env.RETRY_LIMIT){
                        res.writeHead(503, { "Content-Type": "text/plain" })
                        res.end()
                        return
                      }
                    }
                    else {
                      res.writeHead(500, { "Content-Type": "text/plain" })
                      res.end()
                      return
                    }
                  }
                }
              }
            }
            catch (err) {
              res.writeHead(500, { "Content-Type": "text/plain" })
              res.end()
              return
            }
          })
        }
        catch (err) {
          res.writeHead(500, { "Content-Type": "text/plain" })
          res.end()
          return
        }
      }
      // Receiver's section
      else if (method === 'POST' && url === '/retreiveClipboard') {
        try {
          let body = ""
          req.on('data', (chunk) => {
            body += chunk
          })
          req.on('end', async () => {
            try {
              let data = querystring.parse(body)
              let clipID = Number(data.clipID)
              let clipPass = String(data.clipPass)
              if (data.clipID.length != 12 || clipPass.length > 64) {
                res.writeHead(400, { "Content-Type": "text/plain" })
                res.end()
                return
              }
              else {
                // Apply Rate Limiting here
                if(rateLimiter7(req)){
                  res.writeHead(429, { "Content-Type": "text/plain" })
                  res.end()
                  return
                }
                const rl = []
                let clipDoc = await cb.findOne({ clipBoardID: clipID })
                // Check whether the clipboard ID exists or not
                if (clipDoc) {
                  // Check whether the password matches or not
                  if (Date.now() > clipDoc.expiresAt) {
                    res.writeHead(410, { "Content-Type": "text/plain" })
                    res.end()
                    return
                  }
                  const matchCheck = await bcrypt.compare(clipPass, clipDoc.password)
                  if (matchCheck === true) {
                    try {
                      // Before doing decryption and sending the message to the receiver
                      // we need to check the no of read times
                      // Check readcounter value
                      // User opted if maxval>0
                      if (clipDoc.maxReadCount > 0) {
                        // Find the cipboard document that has the ID as the clipID and 
                        // the readcount is less than the max read count
                        // Using findOneAndUpdate to handle the Race Conditions 
                        clipDoc = await cb.findOneAndUpdate({ clipBoardID: clipID, readCount: { $lt: clipDoc.maxReadCount } },
                          { $inc: { readCount: 1 } }, { returnDocument: "after" }
                        )
                        if (!clipDoc || clipDoc.readCount > clipDoc.maxReadCount) {
                          await cb.deleteOne({ clipBoardID: clipID })
                          res.end()
                          return
                        }
                        else if (clipDoc.readCount === clipDoc.maxReadCount) {
                          await ab.updateOne({ param: "clipboardsReadCount" },
                            { $inc: { count: 1 } }, { upsert: true })
                          let keyChosen = Buffer.from(process.env[`AES_KEY_${clipDoc.keyIndex}`], 'hex')
                          let authTagGot = Buffer.from(clipDoc.authTag, 'hex')
                          let ivNeeded = Buffer.from(clipDoc.iv, 'hex')
                          let encryptedMessage = clipDoc.message

                          const decipherObj = crypto.createDecipheriv('aes-256-gcm',
                            keyChosen, ivNeeded)
                          decipherObj.setAuthTag(authTagGot)
                          let decryptedMessage = decipherObj.update(encryptedMessage,
                            'hex', 'utf8')
                          decryptedMessage += decipherObj.final('utf8')
                          await cb.deleteOne({ clipBoardID: clipID })
                          // Analytics of number of clipboards deleted based on read count is collected
                          await ab.updateOne({ param: "clipboardsDeletedBasedOnReadCount" },
                            { $inc: { count: 1 } }, { upsert: true })
                          res.end(decryptedMessage)
                          return
                        }
                        else {
                          // Analytics of number of read count is collected
                          await ab.updateOne({ param: "clipboardsReadCount" },
                            { $inc: { count: 1 } }, { upsert: true })
                          let keyChosen = Buffer.from(process.env[`AES_KEY_${clipDoc.keyIndex}`], 'hex')
                          let authTagGot = Buffer.from(clipDoc.authTag, 'hex')
                          let ivNeeded = Buffer.from(clipDoc.iv, 'hex')
                          let encryptedMessage = clipDoc.message

                          const decipherObj = crypto.createDecipheriv('aes-256-gcm',
                            keyChosen, ivNeeded)
                          decipherObj.setAuthTag(authTagGot)
                          let decryptedMessage = decipherObj.update(encryptedMessage,
                            'hex', 'utf8')
                          decryptedMessage += decipherObj.final('utf8')
                          res.end(decryptedMessage)
                        }
                      }
                      // If user didn't opt for this setting --> 
                      // No need to update the read count
                      else {
                        // Analytics of number of read count is collected
                        await ab.updateOne({ param: "clipboardsReadCount" },
                          { $inc: { count: 1 } }, { upsert: true })
                        let keyChosen = Buffer.from(process.env[`AES_KEY_${clipDoc.keyIndex}`], 'hex')
                        let authTagGot = Buffer.from(clipDoc.authTag, 'hex')
                        let ivNeeded = Buffer.from(clipDoc.iv, 'hex')
                        let encryptedMessage = clipDoc.message

                        const decipherObj = crypto.createDecipheriv('aes-256-gcm',
                          keyChosen, ivNeeded)
                        decipherObj.setAuthTag(authTagGot)
                        let decryptedMessage = decipherObj.update(encryptedMessage,
                          'hex', 'utf8')
                        decryptedMessage += decipherObj.final('utf8')
                        res.end(decryptedMessage)
                        return
                      }
                    }
                    catch (err) {
                      res.writeHead(500, 'text/plain')
                      res.end()
                      return
                    }
                  }
                  else {
                    // It is found that the user has entered the wrong password
                    // Before ending check the no of wrong pwd attempts counter
                    // If maxval>0 then increase wrongcount by 1 
                    //      if exceeds max val then delete the record from the database
                    if (clipDoc.maxWrongPwdCount > 0) {
                      // Using findOneAndUpdate to handle the Race Conditions 
                      clipDoc = await cb.findOneAndUpdate({
                        clipBoardID: clipID,
                        wrongPwdCount: { $lt: clipDoc.maxWrongPwdCount }
                      },
                        { $inc: { wrongPwdCount: 1 } }, { returnDocument: "after" }
                      )

                      if (!clipDoc || clipDoc.wrongPwdCount > clipDoc.maxWrongPwdCount) {
                        await cb.deleteOne({ clipBoardID: clipID })
                      }
                      else if (clipDoc.wrongPwdCount === clipDoc.maxWrongPwdCount) {
                        await cb.deleteOne({ clipBoardID: clipID })
                        // Analytics of number of clipboards deleted based on wrong
                        // password count is collected
                        await ab.updateOne({ param: "clipboardsDeletedBasedOnWrongPasswordCount" },
                          { $inc: { count: 1 } }, { upsert: true })
                      }
                    }
                    res.end()
                    return
                  }
                }
                else {
                  // If clipBoard ID is not found
                  res.writeHead(404, { 'content-type': 'text/plain' })
                  res.end()
                  return
                }
              }
            }
            catch (err) {
              res.writeHead(500, { 'content-type': 'text/plain' })
              res.end()
              return
            }
          })
        }
        catch (err) {
          res.writeHead(500, { 'content-type': 'text/plain' })
          res.end()
          return

        }
      }
      else if (method === "PATCH" && url === "/updateClipboard") {
        try {
          let body = ""
          req.on('data', (chunk) => {
            body += chunk
          })
          req.on('end', async () => {
            try {
              let data = querystring.parse(body)
              let clipID = Number(data.clipID)
              let clipPass = String(data.clipPass)
              let updateText = String(data.updateText)
              let updateID = Number(data.updateID)
              if (updateText.trim().length === 0 || updateText.length <= 0 ||
                data.clipID.length != 12 || clipPass.length <= 0 || data.updateID.length != 12) {
                res.writeHead(400, { 'content-type': 'text/plain' })
                res.end()
                return
              }
              else if (updateText.length > 2500 || clipPass.length > 64) {
                res.writeHead(413, { 'content-type': 'text/plain' })
                res.end()
                return
              }
              else {
                // Apply Rate Limiting here
                if(rateLimiter5(req) || rateLimiter6(req)){
                  res.writeHead(429, {"Content-Type":"text/plain"})
                  res.end()
                  return
                }
                let rec = await cb.findOne({ clipBoardID: clipID })
                if (rec) {
                  if (Date.now() > rec.expiresAt) {
                    res.writeHead(410, { "Content-Type": "text/plain" })
                    res.end()
                    return
                  }
                  else if(rec.updateID !== updateID){
                    // If update id is not matching
                    res.writeHead(404, { "Content-Type": "text/plain" })
                    res.end()
                    return
                  }
                  else if (rec.updateCount >= rec.maxUpdateLimit) {
                    // If update limit exceeded or clipboard is read-only
                    res.writeHead(403, { 'content-type': 'text/plain' })
                    res.end()
                    return
                  }
                  // Compare whether password mathces or not
                  else {
                    const matchCheck = await bcrypt.compare(clipPass, rec.password)
                    if (matchCheck) {
                      // Password is correct

                      // Encrypt the updated text
                      let rIndex = randomIndex()
                      let ivNeeded = generateIV()
                      let encrypted = msgEncryption(updateText, rIndex, ivNeeded)
                      let encryptedMessage = encrypted.message.toString("hex")
                      let authTag = encrypted.authTag
                      // Incremented update count
                      // Using findOneAndUpdate() to handle the race conditions
                      rec = await cb.findOneAndUpdate({ clipBoardID: clipID, updateCount: { $lt: rec.maxUpdateLimit } },
                        { $inc: { updateCount: 1 } }, { returnDocument: "after" })
                      if (!rec || rec.updateCount > rec.maxUpdateLimit) {
                        res.writeHead(400, { "content-type": "text/plain" })
                        res.end()
                        return
                      }
                      else {
                        // Do the updation work
                        await cb.updateOne({ clipBoardID: clipID },
                          {
                            $set: {
                              keyIndex: rIndex,
                              authTag: authTag,
                              message: encryptedMessage,
                              iv: ivNeeded.toString("hex")
                            }
                          }
                        )
                        // Analytics of number of update count is collected
                        await ab.updateOne({ param: "clipboardsUpdateCount" },
                          { $inc: { count: 1 } }, { upsert: true })
                        // Send normal end
                        res.end()
                        return
                      }
                    }
                    else {
                      // User has entered the wrong password
                      if (rec.maxWrongPwdCount > 0) {
                        // If user has opted for it, then do the wrong password count increment
                        rec = await cb.findOneAndUpdate({
                          clipBoardID: clipID,
                          wrongPwdCount: {$lt: rec.maxWrongPwdCount}
                        },
                          {$inc: {wrongPwdCount: 1}},
                          {returnDocument: 'after'}
                        )
                        if (!rec || rec.wrongPwdCount > rec.maxWrongPwdCount) {
                          await cb.deleteOne({ clipBoardID: clipID })
                        }
                        else if(rec.wrongPwdCount === rec.maxWrongPwdCount){
                          // Delete the clipboard record
                          await cb.deleteOne({clipBoardID: clipID})
                          //Increment the analytics counter
                          await ab.updateOne({
                            param: "clipboardsDeletedBasedOnWrongPasswordCount"},
                            {$inc: {count: 1}},
                            {upsert: true})
                        }
                        res.writeHead(400, { 'content-type': 'text/plain' })
                        res.end()
                        return                      
                      }
                      else {
                        res.writeHead(400, { 'content-type': 'text/plain' })
                        res.end()
                        return
                      }
                    }
                  }
                }
                else {
                  // If clipBoard ID is not found
                  res.writeHead(404, { 'content-type': 'text/plain' })
                  res.end()
                  return
                }
              }
            }
            catch (err) {
              res.writeHead(500, { 'Content-Type': 'text/plain' })
              res.end()
              return
            }
          })
        }
        catch (err) {
          res.writeHead(500, { 'Content-Type': 'text/plain' })
          res.end()
          return
        }
      }
      else if (method === 'DELETE' && url === '/instantDelete') {
        try {
          let body = ""
          req.on('data', (chunk) => {
            body += chunk
          })
          req.on('end', async () => {
            try {
              // Apply Rate Limiting concept here
              if(rateLimiter8(req)){
                res.writeHead(429, { "Content-Type": "text/plain" })
                res.end()
                return
              }
              let data = querystring.parse(body)
              let rec = await cb.findOne({ clipBoardID: Number(data.clipID) })
              if (rec) {
                let matchCheck = await bcrypt.compare(data.clipPass, rec.password)
                if (matchCheck) {
                  if (Number(data.revokeID) === rec.revokeID) {
                    let doc = await cb.findOneAndDelete({ clipBoardID: Number(data.clipID), revokeID: Number(data.revokeID) })
                    if (!doc) {
                      res.writeHead(400, { 'Content-Type': 'text/plain' })
                      res.end()
                      return
                    }
                    else {
                      await ab.updateOne({ param: "clipBoardDeletedBasedOnManualDeletion" }, { $inc: { count: 1 } }, { upsert: true })
                      res.writeHead(200, { 'Content-Type': 'text/plain' })
                      res.end()
                      return
                    }
                  }
                  else {
                    res.writeHead(400, { 'Content-Type': 'text/plain' })
                    res.end()
                    return
                  }
                }
                else {
                  res.writeHead(400, { 'Content-Type': 'text/plain' })
                  res.end()
                  return
                }
              }
              else {

                res.writeHead(404, { 'Content-Type': 'text/plain' })
                res.end()
                return
              }
            }
            catch (err) {
              res.writeHead(500, { 'Content-Type': 'text/plain' })
              res.end()
              return
            }
          })
        }
        catch (err) {
          res.writeHead(500, { 'content-type': 'text/plain' })
          res.end()
          return
        }
      }
      else if (method === "POST" && url === "/getOwnerDetails") {
        try {
          let body = ""
          req.on("data", (chunk) => {
            body += chunk
          })
          req.on("end", async () => {
            try {
              let data = querystring.parse(body)
              let clipID = data.clipID
              let clipPass = data.clipPass
              let ownerID = data.ownerID
              if (!clipID || !clipPass || !ownerID || clipID.length != 12 || ownerID.length != 12) {
                res.writeHead(400, { 'content-type': 'text/plain' })
                res.end()
                return
              }
              else if (clipPass.length <= 0 || clipPass.length > 64) {
                res.writeHead(400, { 'content-type': 'text/plain' })
                res.end()
                return
              }
              else {
                // Apply Rate Limiting concept here
                if(rateLimiter9(req)){
                  res.writeHead(429, { "Content-Type": "text/plain" })
                  res.end()
                  return
                }
                // Check whether the document exists with the clipboard id
                let rec = await cb.findOne({ clipBoardID: Number(clipID) })
                if (rec) {
                  if (Date.now() > rec.expiresAt) {
                    // Record is there but TTL has been expired
                    res.writeHead(410, { "Content-Type": "text/plain" })
                    res.end()
                    return
                  }
                  if (Number(ownerID) === rec.ownerID) {
                    // owner ID matched
                    let matchCheck = await bcrypt.compare(clipPass, rec.password)
                    if (matchCheck) {
                      // Password is correct so we can proceed with the decryption of message
                      let keyChosen = Buffer.from(process.env[`AES_KEY_${rec.keyIndex}`], 'hex')
                      let authTagGot = Buffer.from(rec.authTag, 'hex')
                      let ivNeeded = Buffer.from(rec.iv, 'hex')
                      let encryptedMessage = rec.message

                      const decipherObj = crypto.createDecipheriv('aes-256-gcm', keyChosen, ivNeeded)
                      decipherObj.setAuthTag(authTagGot)
                      let decryptedMessage = decipherObj.update(encryptedMessage, 'hex', 'utf8')
                      decryptedMessage += decipherObj.final('utf8')

                      // Now we have got the decrypted message
                      // Let's make the needed JSON format and send it to the frontend JS

                      let neededJSON = {
                        clipBoardID: rec.clipBoardID,
                        message: decryptedMessage,
                        expireSeconds: rec.expireSeconds,
                        expiresAt: rec.expiresAt,
                        readCount: rec.readCount,
                        maxReadCount: rec.maxReadCount,
                        wrongPwdCount: rec.wrongPwdCount,
                        maxWrongPwdCount: rec.maxWrongPwdCount,
                        updateCount: rec.updateCount,
                        maxUpdateLimit: rec.maxUpdateLimit,
                        revokeID: rec.revokeID,
                        ownerID: rec.ownerID,
                        updateID: rec.updateID
                      }
                      res.writeHead(200, { 'content-type': 'application/json' })
                      res.end(JSON.stringify(neededJSON))
                      return
                    }
                    else {
                      // Password Mismatched
                      if (rec.maxWrongPwdCount > 0) {
                        // The owner has said to allow only specific number of wrong password attempts not unlimited
                        // Use of atomic operations to handle the race conditions
                        rec = await cb.findOneAndUpdate({
                          clipBoardID: Number(clipID),
                          wrongPwdCount: { $lt: rec.maxWrongPwdCount }
                        },
                          { $inc: { wrongPwdCount: 1 } }, { returnDocument: "after" })
                        if (!rec) {
                          cb.deleteOne({ clipBoardID: Number(clipID) })
                        }
                        else if (rec.wrongPwdCount === rec.maxWrongPwdCount) {
                          await cb.deleteOne({ clipBoardID: Number(clipID) })
                          await ab.updateOne({ param: "clipboardsDeletedBasedOnWrongPasswordCount" },
                            { $inc: { count: 1 } }, { upsert: true })
                        }
                      }
                      res.writeHead(400, { 'content-type': 'text/plain' })
                      res.end()
                      return
                    }
                  }
                  else {
                    // owner ID mismatched
                    res.writeHead(400, { 'content-type': 'text/plain' })
                    res.end()
                    return
                  }
                }
                else {
                  // Record not found
                  res.writeHead(404, { 'content-type': 'text/plain' })
                  res.end()
                  return
                }
              }
            }
            catch (err) {
              res.writeHead(500, { 'content-type': 'text/plain' })
              res.end()
              return
            }
          })
        }
        catch (err) {
          res.writeHead(500, { 'content-type': 'text/plain' })
          res.end()
          return
        }
      }
      else if(method === "PATCH" && url === "/adminChangeRevoke"){
        try{
          let body = ""
          req.on("data", (chunk) => {
            body += chunk
          })
          req.on("end", async () => {
            try{
              let data = querystring.parse(body)
              let clipID = data.clipID
              let password = data.clipPass
              let adminID = data.adminID
              let newRevokeID = data.newRevokeID
              if(!clipID || !password || !adminID || !newRevokeID || password.length<=0 || password.length>64 ||
                clipID.length!=12 || adminID.length!=12 || newRevokeID.length!=12){
                res.writeHead(400, { 'content-type': 'text/plain' })
                res.end()
                return
              }
              else{
                clipID = Number(clipID)
                adminID = Number(adminID)
                newRevokeID = Number(newRevokeID)
                if(clipID<100000000000 || clipID>=1000000000000 || adminID<100000000000 || adminID>=1000000000000 || 
                  newRevokeID<100000000000 || newRevokeID>=1000000000000){
                  res.writeHead(400, { 'content-type': 'text/plain' })
                  res.end()
                  return
                }
                // Rate Limiting
                if(rateLimiter10(req) || rateLimiter11(req)){
                  res.writeHead(429, { 'content-type': 'text/plain' })
                  res.end()
                  return
                }
                else{
                  // Basic checks have been passed. Now find the record
                  let rec = await cb.findOne({ clipBoardID: Number(clipID) })
                  if (!rec) {
                    res.writeHead(404, { 'content-type': 'text/plain' })
                    res.end()
                    return
                  }
                  else{
                    if (Date.now() > rec.expiresAt) {
                      // Record is there but TTL has been expired
                      res.writeHead(410, { "Content-Type": "text/plain" })
                      res.end()
                      return
                    }
                    else{
                      // Record exists with valid TTL
                      // Check for matching Admin ID
                      if(adminID === rec.adminID){
                        try{
                          const matchCheck = await bcrypt.compare(password, rec.password)
                          if(matchCheck){
                            // Password matched
                            await cb.updateOne({clipBoardID: clipID}, {$set: {revokeID: newRevokeID}})
                            // Analytics counter updates
                            await ab.updateOne({param: "revokeIDupdates"}, {$inc: {count: 1}}, {upsert: true})
                            // Return HTTP 200 Status Code --- OK
                            res.writeHead(200, { 'content-type': 'text/plain' })
                            res.end()
                            return
                          }
                          else{
                            // Password not matched
                            // Increment wrong password counter
                            if(rec.maxWrongPwdCount > 0){
                              // Increment Counter
                              rec = await cb.findOneAndUpdate({
                                clipBoardID: clipID,
                                wrongPwdCount: { $lt: rec.maxWrongPwdCount }
                              },
                                { $inc: { wrongPwdCount: 1 } }, { returnDocument: "after" }
                              )

                              if (!rec || rec.wrongPwdCount > rec.maxWrongPwdCount) {
                                await cb.deleteOne({ clipBoardID: clipID })
                              }
                              else if (rec.wrongPwdCount === rec.maxWrongPwdCount) {
                                await cb.deleteOne({ clipBoardID: clipID })
                                // Analytics of number of clipboards deleted based on wrong
                                // password count is collected
                                await ab.updateOne({ param: "clipboardsDeletedBasedOnWrongPasswordCount" },
                                  { $inc: { count: 1 } }, { upsert: true })
                              }
                              res.writeHead(400, { 'content-type': 'text/plain' })
                              res.end()
                              return
                            }
                            else{
                              // No need to increment Counter
                              res.writeHead(400, { 'content-type': 'text/plain' })
                              res.end()
                              return
                            }
                          }
                        }
                        catch(err){
                          res.writeHead(500, {'content-type' : 'text/plain'})
                          res.end()
                          return
                        }
                      }
                      else{
                        // Admin ID Not Matched
                        res.writeHead(404, { 'content-type': 'text/plain' })
                        res.end()
                        return
                      }
                    }
                  }
                }
              }
            }
            catch(err){
              res.writeHead(500, { 'content-type': 'text/plain' })
              res.end()
              return
            }            
          })
        }
        catch(err){
          res.writeHead(500, { 'content-type': 'text/plain' })
          res.end()
          return
        }
      }
      else if(method === "PATCH" && url === "/adminChangeOwner"){
        try{
          let body = ""
          req.on("data", (chunk) => {
            body += chunk
          })
          req.on("end", async () => {
            try{
              let data = querystring.parse(body)
              let clipID = data.clipID
              let password = data.clipPass
              let adminID = data.adminID
              let newOwnerID = data.newOwnerID
              if(!clipID || !password || !adminID || !newOwnerID || password.length<=0 || password.length>64 ||
                clipID.length!=12 || adminID.length!=12 || newOwnerID.length!=12){
                res.writeHead(400, { 'content-type': 'text/plain' })
                res.end()
                return
              }
              else{
                clipID = Number(clipID)
                adminID = Number(adminID)
                newOwnerID = Number(newOwnerID)
                if(clipID<100000000000 || clipID>=1000000000000 || adminID<100000000000 || adminID>=1000000000000 || 
                  newOwnerID<100000000000 || newOwnerID>=1000000000000){
                  res.writeHead(400, { 'content-type': 'text/plain' })
                  res.end()
                  return
                }
                // Rate Limiting
                if(rateLimiter12(req) || rateLimiter13(req)){
                  res.writeHead(429, { 'content-type': 'text/plain' })
                  res.end()
                  return
                }
                else{
                  // Basic checks have been passed. Now find the record
                  let rec = await cb.findOne({ clipBoardID: Number(clipID) })
                  if (!rec) {
                    res.writeHead(404, { 'content-type': 'text/plain' })
                    res.end()
                    return
                  }
                  else{
                    if (Date.now() > rec.expiresAt) {
                      // Record is there but TTL has been expired
                      res.writeHead(410, { "Content-Type": "text/plain" })
                      res.end()
                      return
                    }
                    else{
                      // Record exists with valid TTL
                      // Check for matching Admin ID
                      if(adminID === rec.adminID){
                        try{
                          const matchCheck = await bcrypt.compare(password, rec.password)
                          if(matchCheck){
                            // Password matched
                            await cb.updateOne({clipBoardID: clipID}, {$set: {ownerID: newOwnerID}})
                            // Analytics counter updates
                            await ab.updateOne({param: "ownerIDupdates"}, {$inc: {count: 1}}, {upsert: true})
                            // Return HTTP 200 Status Code --- OK
                            res.writeHead(200, { 'content-type': 'text/plain' })
                            res.end()
                            return
                          }
                          else{
                            // Password not matched
                            // Increment wrong password counter
                            if(rec.maxWrongPwdCount > 0){
                              // Increment Counter
                              rec = await cb.findOneAndUpdate({
                                clipBoardID: clipID,
                                wrongPwdCount: { $lt: rec.maxWrongPwdCount }
                              },
                                { $inc: { wrongPwdCount: 1 } }, { returnDocument: "after" }
                              )

                              if (!rec || rec.wrongPwdCount > rec.maxWrongPwdCount) {
                                await cb.deleteOne({ clipBoardID: clipID })
                              }
                              else if (rec.wrongPwdCount === rec.maxWrongPwdCount) {
                                await cb.deleteOne({ clipBoardID: clipID })
                                // Analytics of number of clipboards deleted based on wrong
                                // password count is collected
                                await ab.updateOne({ param: "clipboardsDeletedBasedOnWrongPasswordCount" },
                                  { $inc: { count: 1 } }, { upsert: true })
                              }
                              res.writeHead(400, { 'content-type': 'text/plain' })
                              res.end()
                              return
                            }
                            else{
                              // No need to increment Counter
                              res.writeHead(400, { 'content-type': 'text/plain' })
                              res.end()
                              return
                            }
                          }
                        }
                        catch(err){
                          res.writeHead(500, {'content-type' : 'text/plain'})
                          res.end()
                          return
                        }
                      }
                      else{
                        // Admin ID Not Matched
                        res.writeHead(404, { 'content-type': 'text/plain' })
                        res.end()
                        return
                      }
                    }
                  }
                }
              }
            }
            catch(err){
              res.writeHead(500, { 'content-type': 'text/plain' })
              res.end()
              return
            }            
          })
        }
        catch(err){
          res.writeHead(500, { 'content-type': 'text/plain' })
          res.end()
          return
        }
      }
      else if(method === "PATCH" && url === "/adminChangeUpdate"){
        try{
          let body = ""
          req.on("data", (chunk) => {
            body += chunk
          })
          req.on("end", async () => {
            try{
              let data = querystring.parse(body)
              let clipID = data.clipID
              let password = data.clipPass
              let adminID = data.adminID
              let newUpdateID = data.newUpdateID
              if(!clipID || !password || !adminID || !newUpdateID || password.length<=0 || password.length>64 ||
                clipID.length!=12 || adminID.length!=12 || newUpdateID.length!=12){
                res.writeHead(400, { 'content-type': 'text/plain' })
                res.end()
                return
              }
              else{
                clipID = Number(clipID)
                adminID = Number(adminID)
                newUpdateID = Number(newUpdateID)
                if(clipID<100000000000 || clipID>=1000000000000 || adminID<100000000000 || adminID>=1000000000000 || 
                  newUpdateID<100000000000 || newUpdateID>=1000000000000){
                  res.writeHead(400, { 'content-type': 'text/plain' })
                  res.end()
                  return
                }
                // Rate Limiting
                if(rateLimiter14(req) || rateLimiter15(req)){
                  res.writeHead(429, { 'content-type': 'text/plain' })
                  res.end()
                  return
                }
                else{
                  // Basic checks have been passed. Now find the record
                  let rec = await cb.findOne({ clipBoardID: Number(clipID) })
                  if (!rec) {
                    res.writeHead(404, { 'content-type': 'text/plain' })
                    res.end()
                    return
                  }
                  else{
                    if (Date.now() > rec.expiresAt) {
                      // Record is there but TTL has been expired
                      res.writeHead(410, { "Content-Type": "text/plain" })
                      res.end()
                      return
                    }
                    else{
                      // Record exists with valid TTL
                      // Check for matching Admin ID
                      if(adminID === rec.adminID){
                        try{
                          const matchCheck = await bcrypt.compare(password, rec.password)
                          if(matchCheck){
                            // Password matched
                            await cb.updateOne({clipBoardID: clipID}, {$set: {updateID: newUpdateID}})
                            // Analytics counter updates
                            await ab.updateOne({param: "updateIDupdates"}, {$inc: {count: 1}}, {upsert: true})
                            // Return HTTP 200 Status Code --- OK
                            res.writeHead(200, { 'content-type': 'text/plain' })
                            res.end()
                            return
                          }
                          else{
                            // Password not matched
                            // Increment wrong password counter
                            if(rec.maxWrongPwdCount > 0){
                              // Increment Counter
                              rec = await cb.findOneAndUpdate({
                                clipBoardID: clipID,
                                wrongPwdCount: { $lt: rec.maxWrongPwdCount }
                              },
                                { $inc: { wrongPwdCount: 1 } }, { returnDocument: "after" }
                              )

                              if (!rec || rec.wrongPwdCount > rec.maxWrongPwdCount) {
                                await cb.deleteOne({ clipBoardID: clipID })
                              }
                              else if (rec.wrongPwdCount === rec.maxWrongPwdCount) {
                                await cb.deleteOne({ clipBoardID: clipID })
                                // Analytics of number of clipboards deleted based on wrong
                                // password count is collected
                                await ab.updateOne({ param: "clipboardsDeletedBasedOnWrongPasswordCount" },
                                  { $inc: { count: 1 } }, { upsert: true })
                              }
                              res.writeHead(400, { 'content-type': 'text/plain' })
                              res.end()
                              return
                            }
                            else{
                              // No need to increment Counter
                              res.writeHead(400, { 'content-type': 'text/plain' })
                              res.end()
                              return
                            }
                          }
                        }
                        catch(err){
                          res.writeHead(500, {'content-type' : 'text/plain'})
                          res.end()
                          return
                        }
                      }
                      else{
                        // Admin ID Not Matched
                        res.writeHead(404, { 'content-type': 'text/plain' })
                        res.end()
                        return
                      }
                    }
                  }
                }
              }
            }
            catch(err){
              res.writeHead(500, { 'content-type': 'text/plain' })
              res.end()
              return
            }            
          })
        }
        catch(err){
          res.writeHead(500, { 'content-type': 'text/plain' })
          res.end()
          return
        }
      }
      else if(method === "PATCH" && url === '/recover'){
        let body = ""
        req.on('data', (chunk) => {
          body += chunk
        })
        req.on('end', async ()=> {
          try{
            let data = querystring.parse(body)
            let clipID = Number(data.clipID)
            let clipPass = data.clipPass
            let recoveryID = data.recoveryID
            let recoveryIDHash = hashFunction(String(Number(recoveryID)))
            if (!clipID || !clipPass || !recoveryID || recoveryID.length!=12 || String(clipID).length!=12){
              res.writeHead(400, { 'content-type': 'text/plain' })
              res.end()
              return
            }
            // Rate Limiting
            if(rateLimiter16(req) || rateLimiter17(req)){
              res.writeHead(429, { 'content-type': 'text/plain' })
              res.end()
              return
            }
            // If passed, check the database
            try{
              let rec = await cb.findOne({clipBoardID: clipID})
              if(!rec){
                res.writeHead(404, { 'content-type': 'text/plain' })
                res.end()
                return
              }
              else if(Date.now() > rec.expiresAt){
                res.writeHead(410, { 'content-type': 'text/plain' })
                res.end()
                return
              }
              else{
                if(recoveryIDHash != rec.recoveryID){
                  res.writeHead(400, { 'content-type': 'text/plain' })
                  res.end()
                  return
                }
                else{
                  const newPassword = await bcrypt.hash(clipPass, Number(process.env.BUFFER_SALT_ROUNDS))
                  // Update with new password
                  let cnf = await cb.findOneAndUpdate({clipBoardID: clipID}, {$set: {password: newPassword}}, {returnDocument: "after"})
                  if(cnf){
                    // Update analytics counter
                    await ab.updateOne({param: "passwordUpdates"}, {$inc: {count: 1}}, {upsert: true})
                    res.writeHead(200, { 'content-type': 'text/plain' })
                    res.end()
                    return
                  }
                  else{
                    res.writeHead(400, { 'content-type': 'text/plain' })
                    res.end()
                    return
                  }
                }
              }
            }
            catch(err){
              res.writeHead(500, { 'content-type': 'text/plain' })
              res.end()
              return
            }
          }
          catch(err){
            res.writeHead(500, { 'content-type': 'text/plain' })
            res.end()
            return
          }
        })
      }
      else if(method === "PATCH" && url === "/adminChangeRecovery"){
        try{
          let body = ""
          req.on("data", (chunk) => {
            body += chunk
          })
          req.on("end", async () => {
            try{
              let data = querystring.parse(body)
              let clipID = data.clipID
              let password = data.clipPass
              let adminID = data.adminID
              let newRecoveryID = data.newRecoveryID
              if(!clipID || !password || !adminID || !newRecoveryID || password.length<=0 || password.length>64 ||
                clipID.length!=12 || adminID.length!=12 || newRecoveryID.length!=12){
                res.writeHead(400, { 'content-type': 'text/plain' })
                res.end()
                return
              }
              else{
                clipID = Number(clipID)
                adminID = Number(adminID)
                newRecoveryID = Number(newRecoveryID)
                if(clipID<100000000000 || clipID>=1000000000000 || adminID<100000000000 || adminID>=1000000000000 || 
                  newRecoveryID<100000000000 || newRecoveryID>=1000000000000){
                  res.writeHead(400, { 'content-type': 'text/plain' })
                  res.end()
                  return
                }
                // Rate Limiting
                if(rateLimiter18(req) || rateLimiter19(req)){
                  res.writeHead(429, { 'content-type': 'text/plain' })
                  res.end()
                  return
                }
                else{
                  // Basic checks have been passed. Now find the record
                  let rec = await cb.findOne({ clipBoardID: Number(clipID) })
                  if (!rec) {
                    res.writeHead(404, { 'content-type': 'text/plain' })
                    res.end()
                    return
                  }
                  else{
                    if (Date.now() > rec.expiresAt) {
                      // Record is there but TTL has been expired
                      res.writeHead(410, { "Content-Type": "text/plain" })
                      res.end()
                      return
                    }
                    else{
                      // Record exists with valid TTL
                      // Check for matching Admin ID
                      if(adminID === rec.adminID){
                        try{
                          const matchCheck = await bcrypt.compare(password, rec.password)
                          if(matchCheck){
                            let recoveryIDHash = hashFunction(String(newRecoveryID)) 
                            // Password matched
                            await cb.updateOne({clipBoardID: clipID}, {$set: {recoveryID: recoveryIDHash}})
                            // Analytics counter updates
                            await ab.updateOne({param: "recoveryIDupdates"}, {$inc: {count: 1}}, {upsert: true})
                            // Return HTTP 200 Status Code --- OK
                            res.writeHead(200, { 'content-type': 'text/plain' })
                            res.end()
                            return
                          }
                          else{
                            // Password not matched
                            // Increment wrong password counter
                            if(rec.maxWrongPwdCount > 0){
                              // Increment Counter
                              rec = await cb.findOneAndUpdate({
                                clipBoardID: clipID,
                                wrongPwdCount: { $lt: rec.maxWrongPwdCount }
                              },
                                { $inc: { wrongPwdCount: 1 } }, { returnDocument: "after" }
                              )

                              if (!rec || rec.wrongPwdCount > rec.maxWrongPwdCount) {
                                await cb.deleteOne({ clipBoardID: clipID })
                              }
                              else if (rec.wrongPwdCount === rec.maxWrongPwdCount) {
                                await cb.deleteOne({ clipBoardID: clipID })
                                // Analytics of number of clipboards deleted based on wrong
                                // password count is collected
                                await ab.updateOne({ param: "clipboardsDeletedBasedOnWrongPasswordCount" },
                                  { $inc: { count: 1 } }, { upsert: true })
                              }
                              res.writeHead(400, { 'content-type': 'text/plain' })
                              res.end()
                              return
                            }
                            else{
                              // No need to increment Counter
                              res.writeHead(400, { 'content-type': 'text/plain' })
                              res.end()
                              return
                            }
                          }
                        }
                        catch(err){
                          console.log(err)
                          res.writeHead(500, {'content-type' : 'text/plain'})
                          res.end()
                          return
                        }
                      }
                      else{
                        // Admin ID Not Matched
                        res.writeHead(404, { 'content-type': 'text/plain' })
                        res.end()
                        return
                      }
                    }
                  }
                }
              }
            }
            catch(err){
              console.log(err)
              res.writeHead(500, { 'content-type': 'text/plain' })
              res.end()
              return
            }            
          })
        }
        catch(err){
          console.log("Came here")
          console.log(err)
          res.writeHead(500, { 'content-type': 'text/plain' })
          res.end()
          return
        }
      }
      else {
        res.writeHead(404, { "content-type": 'text/html' })
        fs.createReadStream('./pageNotFound.html').pipe(res)
      }
    }).listen(process.env.PORT, '0.0.0.0', () => {

    })
  }
  catch (err) {

  }
}

connectDB()