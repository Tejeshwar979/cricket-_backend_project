const express = require('express')
const path = require('path')

const {open} = require('sqlite')
const sqlite3 = require('sqlite3')

let db = null

const dbpath = path.join(__dirname, 'cricketTeam.db')

const app = express()
app.use(express.json())

//converting to camel_case

const convertDbObjectToResponseObject = dbObject => {
  return {
    playerId: dbObject.player_id,
    playerName: dbObject.player_name,
    jerseyNumber: dbObject.jersey_number,
    role: dbObject.role,
  }
}

// database linking

const connectdatabase = async () => {
  try {
    db = await open({
      filename: dbpath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('server is running')
    })
  } catch (err) {
    console.log(`DB error ${err.message}`)
    process.exit(1)
  }
}

connectdatabase()

// get api1 call

app.get('/players/', async (request, response) => {
  const dbquery = `
            SELECT * FROM 
            cricket_team 
        `
  const array = await db.all(dbquery)
  response.send(
    array.map(eachPlayer => convertDbObjectToResponseObject(eachPlayer)),
  )
})

// get post call

app.post('/players/', async (request, response) => {
  const details = request.body
  const {playerName, jerseyNumber, role} = details
  const dbquery = `
      INSERT INTO 
      cricket_team (player_name ,jersey_number ,role)
      VALUES (
           '${playerName}', 
            ${jerseyNumber} , 
           '${role}'
      )
    `
  await db.run(dbquery)
  response.send('Player Added to Team')
})

// get api selected call

app.get('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params

  const dbquery = `
    SELECT * FROM
    cricket_team 
    WHERE  player_id = ${playerId};
    `

  const array = await db.get(dbquery)
  response.send(array)
})

app.put('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params

  const updates = request.body

  const {playerName, jerseyNumber, role} = updates

  const dbquery = `
    UPDATE 
    cricket_team 
    SET 
    player_name = '${playerName}', 
    jersey_number = ${jerseyNumber}, 
    role = '${role}'
    WHERE player_id = ${playerId};
    `
  await db.run(dbquery)
  response.send('Player Details Updated')
})

app.delete('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const dbquery = `
    DELETE FROM 
    cricket_team
    WHERE
    player_id = ${playerId}
    `

  await db.run(dbquery)
  response.send('Player Removed')
})

module.exports = app
