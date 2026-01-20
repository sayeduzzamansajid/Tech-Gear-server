require('dotenv').config()
const express = require('express')
const cors = require('cors')
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb')
const port = process.env.PORT || 3001

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// MongoDB Connection
const uri = process.env.MONGODB_URI
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
})

async function run() {
  try {
    // --- Collections ---
    const db = client.db('tech-gear') // Using your DB name
    const itemsCollection = db.collection('items') // Collection for your products

    // --- ITEMS / PRODUCTS ROUTES ---

    // GET /items - Fetch all items
    app.get('/items', async (req, res) => {
      try {
        const result = await itemsCollection.find().toArray()
        res.send(result)
      } catch (error) {
        res.status(500).send({ message: 'Failed to fetch items' })
      }
    })

    // GET /items/:id - Fetch single item by custom ID
    app.get('/items/:id', async (req, res) => {
      try {
        const id = parseInt(req.params.id)
        const query = { id: id } // Using custom integer ID
        const result = await itemsCollection.findOne(query)
        
        if (!result) {
          return res.status(404).send({ message: 'Item not found' })
        }
        res.send(result)
      } catch (error) {
        res.status(500).send({ message: 'Failed to fetch item' })
      }
    })

    // POST /items - Add new item (with Auto-Increment ID)
    app.post('/items', async (req, res) => {
      try {
        const itemData = req.body
        console.log(itemData);
        // Find the item with the highest ID to increment
        const lastItem = await itemsCollection.find().sort({ id: -1 }).limit(1).toArray()
        const newId = lastItem.length > 0 ? lastItem[0].id + 1 : 1
        
        const newItem = {
          ...itemData,
          id: newId,
          price: parseFloat(itemData.price),
          specs: itemData.specs || {}
        }

        const result = await itemsCollection.insertOne(newItem)
        res.send(result)
        console.log(result);
      } catch (error) {
        res.status(500).send({ message: 'Failed to add item' })
      }
    })

    // DELETE /items/:id - Delete item
    app.delete('/items/:id', async (req, res) => {
      try {
        const id = parseInt(req.params.id)
        const query = { id: id }
        const result = await itemsCollection.deleteOne(query)
        
        if (result.deletedCount === 0) {
            return res.status(404).send({ message: 'Item not found' })
        }
        res.send(result)
      } catch (error) {
        res.status(500).send({ message: 'Failed to delete item' })
      }
    })

    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!")

  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close(); 
  }
}
run().catch(console.dir)

// Root API
app.get('/', (req, res) => {
  res.send('tech-gear Server is Running...')
})

app.listen(port, () => {
  console.log(`Server is running on port ${port}`)
})