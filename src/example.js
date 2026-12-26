// The checkout flow from the approved design. Everyone gets it once, as an example to look at and edit.

const COLUMN = 246
const box = (id, label, column, y) => ({
  id,
  type: 'box',
  position: { x: column * COLUMN, y },
  data: { label },
})
const arrow = (id, source, target, label = '') => ({ id, type: 'arrow', source, target, data: { label } })

export const checkout = () => ({
  name: 'Checkout',
  nodes: [
    box('n1', 'Cart', 0, 280),
    box('n2', 'Guest details', 1, 60),
    box('n3', 'Sign in', 1, 280),
    box('n4', 'Shipping', 2, 170),
    box('n5', 'Reset password', 2, 400),
    box('n6', 'Fix address', 3, 0),
    box('n7', 'Payment', 3, 170),
    box('n8', 'Bank check', 4, 170),
    box('n9', 'Card declined', 4, 440),
    box('n10', 'Order placed', 5, 30),
    box('n11', 'Order cancelled', 5, 300),
    box('n12', 'Try another card', 5, 440),
  ],
  edges: [
    arrow('e1', 'n1', 'n2', 'guest'),
    arrow('e2', 'n1', 'n3'),
    arrow('e3', 'n2', 'n4'),
    arrow('e4', 'n3', 'n4', 'signed in'),
    arrow('e5', 'n3', 'n5', 'failed'),
    arrow('e6', 'n4', 'n6', 'invalid'),
    arrow('e7', 'n4', 'n7'),
    arrow('e8', 'n7', 'n10', 'approved'),
    arrow('e9', 'n7', 'n8', 'waiting'),
    arrow('e10', 'n7', 'n9', 'declined'),
    arrow('e11', 'n8', 'n10', 'verified'),
    arrow('e12', 'n8', 'n11', 'timed out'),
    arrow('e13', 'n9', 'n12'),
  ],
})
