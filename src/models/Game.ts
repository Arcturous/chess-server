export interface Game {
    id: number;
    player_white: number;
    player_black: number;
    moves: string[];  // array of SAN or algebraic moves
    result: "1-0" | "0-1" | "1/2-1/2";
    created_at: Date;
}
