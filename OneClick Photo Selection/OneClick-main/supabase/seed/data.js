// Sample user data (businesses)
const users = [
  {
    phone: "919876543210",
    password: "password123",
    user_metadata: {
      email: "admin@example.com",
      display_name: "System Administrator",
    },
    isAdmin: true,
    customers: [], // Admin doesn't have customers
  },
  {
    phone: "919876543212",
    password: "password123",
    user_metadata: {
      email: "bob@photography.com",
      user_role: "photographer",
      display_name: "Bob's Photography",
    },
    customers: [
      {
        name: "Michael Wilson",
        email: "michael@example.com",
        phone: "919876540001",
      },
      {
        name: "Emily Davis",
        email: "emily@example.com",
        phone: "919876540002",
      },
    ],
  },
  {
    phone: "919876543213",
    password: "password123",
    user_metadata: {
      email: "alice@photography.com",
      user_role: "photographer",
      display_name: "Alice Williams Photography",
    },
    customers: [
      {
        name: "James Taylor",
        email: "james@example.com",
        phone: "919876540003",
      },
      {
        name: "Sophia Martinez",
        email: "sophia@example.com",
        phone: "919876540004",
      },
    ],
  },
  {
    phone: "919876543214",
    password: "password123",
    user_metadata: {
      email: "david@photolab.com",
      user_role: "lab",
      display_name: "David's Photo Lab",
    },
    customers: [
      {
        name: "Robert Johnson",
        email: "robert@example.com",
        phone: "919876540005",
      },
      {
        name: "Olivia Thompson",
        email: "olivia@example.com",
        phone: "919876540006",
      },
    ],
  },
  {
    phone: "919876543215",
    password: "password123",
    user_metadata: {
      email: "sarah@printstudio.com",
      user_role: "lab",
      display_name: "Sarah's Print Studio",
    },
    customers: [
      {
        name: "William Anderson",
        email: "william@example.com",
        phone: "919876540007",
      },
      {
        name: "Emma Garcia",
        email: "emma@example.com",
        phone: "919876540008",
      },
    ],
  },
]

// Sample album names
const albumNames = [
  "Wedding Day",
  "Family Portrait",
  "Graduation Ceremony",
  "Baby Photoshoot",
  "Corporate Event",
]

// Sample folder names
const folderNames = [
  "Preparation",
  "Ceremony",
  "Reception",
  "Group Photos",
  "Candid Shots",
]

export { users, albumNames, folderNames }
