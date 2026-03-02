// frontend/src/components/CoinGraph.js
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useEffect, useState } from 'react';
import api from '../services/api'; // Use your existing axios instance

const CoinGraph = () => {
    const [data, setData] = useState([]);

    useEffect(() => {
        api.get('/coins/history')
            .then(res => setData(res.data))
            .catch(err => console.error("Data fetch failed", err));
    }, []);

    return (
        <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="price" stroke="#8884d8" />
            </LineChart>
        </ResponsiveContainer>
    );
};

export default CoinGraph;