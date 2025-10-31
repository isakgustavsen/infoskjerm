import { createAccessControl } from "better-auth/plugins/access";


const statement = {
    'organizations': ['read', 'write', 'update', 'delete']
} as const

const ac = createAccessControl(statement)