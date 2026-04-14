import mongoose from 'mongoose';

async function test() {
  await mongoose.connect('mongodb://localhost:27017/veracity');
  
  const User = mongoose.model('User', new mongoose.Schema({}, {strict: false}));
  const Product = mongoose.model('Product', new mongoose.Schema({}, {strict: false}));
  const Message = mongoose.model('Message', new mongoose.Schema({}, {strict: false}));
  
  const messages = await Message.find({});
  console.log('--- ALL MESSAGES ---');
  messages.forEach(m => console.log(JSON.stringify(m, null, 2)));

  const products = await Product.find({ _id: { $in: messages.map(m => m.product) } });
  console.log('\n--- MESSAGE PRODUCTS ---');
  products.forEach(p => console.log('Product:', p._id, 'createdBy:', p.createdBy));

  process.exit();
}

test();
