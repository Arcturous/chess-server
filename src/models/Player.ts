export interface Player {
    id: number;
    username: string;
    password_hash: string;
    elo: number;
    created_at: Date;
}
