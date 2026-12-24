import express from 'express'
import PRODUCTS from './Database/Products.js'

const app = express()
app.use(express.json())

app.get('/api/products/', (req, res) => {


    if (req.query.search) {
        const filterProduct = PRODUCTS.filter((product) =>
            product.name.toLowerCase().includes(req.query.search.toLowerCase())
        )
        res.send(filterProduct)
        return;
    }
    setTimeout(() => {
        res.send(PRODUCTS)
    }, 1000);


})

app.post('/api/products/', (req, res) => {
    const { name, price, description } = req.body

    const newProduct = {
        'name': name, 'price': price, 'description': description
    }

    PRODUCTS.push({id: Math.round(Math.random() * 100) ,'name': newProduct.name, 'price': newProduct.price, 'description': newProduct.description})

    res.status(201).json({
        message: 'product added successfully',
        data: newProduct,
    })
})

app.delete('/api/products/', (req, res) => {
    const productID = req.body;
    
    const index = PRODUCTS.findIndex((product) => product.id === productID.id)

    if (index === -1) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

    PRODUCTS.splice(index, 1)

     res.status(200).json({ message : 'product delete successfully!',
    })
})

app.put('/api/products', (req, res) => {
    const {name, price, description, productID} = req.body

    const index = PRODUCTS.findIndex((product) => product.id === productID)
    if (index !== -1) {
        PRODUCTS[index].name = name
        PRODUCTS[index].price = price
        PRODUCTS[index].description = description
    }
    else{
        res.status(404).json({
            message: 'Product not found to update'
        })
    }

    res.status(200).json({message: 'Product update successfully!'})
    const updatedProductDetail = {
        // name :name,
        // price:price,
        // description:description
    }
})


app.listen(3001, () => {
    console.log('Server is running on http://localhost:3001')
})