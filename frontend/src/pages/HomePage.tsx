import React, { useEffect, useState } from 'react';

import { Box, CircularProgress, Container, Grid, Typography } from '@mui/material';

import api from '../api';
import '../App.css';
import AddStockComponent from '../components/AddStock';
import StockInfoCard from '../components/card-view/StockInfoCard';
import AddStockModal from '../components/modals/AddStockModal';
import NavBar from '../components/Navbar';
import BasicTable from '../components/table-view/StockTable';
import { Additem, Stock } from '../interfaces/index';
import LoginButton from './LoginButton';


const HomePage: React.FC = () => {
    const [stocks, setStocks] = useState<Stock[]>([]);
    const [addStock, setAddStock] = useState<Additem>({ symbol: "" });
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isAddStockModalOpen, setIsAddStockModalOpen] = useState(false);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        console.log(event.target.value);
        setAddStock({ symbol: event.target.value });
    }

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {

        setIsAddStockModalOpen(false);
        event.preventDefault();
        const postRequest = async () => {
            try {

                const response = await api.post("http://127.0.0.1:8000/stock", addStock);
                const data = response.data;
                if (data['status'] === 'failed') {
                    alert('Stock is already in your wishlist');
                    setAddStock({ symbol: "" });
                } else {
                    window.location.reload();
                }
            } catch (err) {
                localStorage.setItem('message', 'Stock is already in your wishlist');
                console.log(err);
            }
        }
        postRequest();
    }


    useEffect(() => {
        const fetchdata = async () => {
            setIsLoading(true);
            try {
                const response = await api.get("http://127.0.0.1:8000/stock");
                setStocks(response.data);
                localStorage.setItem("authenticated", "true");
                localStorage.setItem('message', '');
                setIsLoading(false);
            } catch (err) {
                localStorage.setItem("authenticated", "false");
                console.log("Error : ", err);
            }
        }
        fetchdata();
    }, []);

    return (
        <div className='main-container'>
            <div className="container"></div>
            <Box sx={{
                px: {
                    sm: "5vw",
                    md: "10vw",
                    lg: "15vw"
                }
            }} >
                <Box
                    sx={{}}
                    display={"flex"}
                    justifyContent={"center"}
                >
                <NavBar
                    addStockComponent={
                        <AddStockComponent
                            stocks={stocks}
                            addStock={addStock}
                            handleChange={handleChange}
                            handleSubmit={handleSubmit}
                            showAddStockModal={() => setIsAddStockModalOpen(true)}
                        />}
                />
                </Box>

                {
                    localStorage.getItem('token') ?
                        <Box>
                            <StockWishlist stocks={stocks} isLoading={isLoading} />
                            <Box sx={{ py: 4 }} ><BasicTable rows={stocks} /></Box>
                        </Box> :
                        <LoginButton />
                }
                <AddStockModal
                    isOpen={isAddStockModalOpen}
                    handleChange={handleChange}
                    handleSubmit={handleSubmit}
                    addStock={addStock}
                    handleClose={() => setIsAddStockModalOpen(false)}
                    stocks={stocks}
                />
            </Box>

        </div>
    )
}

export default HomePage;

const StockWishlist = ({ stocks, isLoading }: { stocks: Stock[], isLoading: boolean }) => {
    return (
        <Container sx={{ py: '6rem', }}>
            <Typography
                fontFamily={'system-ui'}
                textAlign={'center'}
                py={4}
                pb={6}
                color="rgba(61, 61, 61, 1)"
                sx={{
                    fontSize: {
                        xs: '2em',
                        sm: '2.5em',
                        md: '3.5em'
                    }
                }}
            > Your Stock Wishlists</Typography>

            {
                isLoading ?

                    <Box display={'flex'} justifyContent={'center'} width={'100%'} py={6}>
                        <CircularProgress />
                    </Box>
                    :

                    <Grid container spacing={4}>
                        {
                            stocks.map(
                                stock => (
                                    <Grid item
                                        xs={10} sm={6}
                                        md={5} lg={4}
                                        key={stock.symbol}
                                        sx={{ margin: 'auto' }}
                                    >
                                        <StockInfoCard stock={stock} />
                                    </Grid>
                                )
                            )
                        }
                    </Grid>
            }
        </Container>
    )
}
